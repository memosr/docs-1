"""Behavior tests for the Nava Guardian Python example.

Unit cases inject a transport; end-to-end cases run the script against a local
http.server. No network access and no third-party dependencies.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer

import main as guardian

EXAMPLE_DIR = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(EXAMPLE_DIR, "main.py")
API_KEY = "test-secret"


def verdict_fixture(**overrides):
    verdict = {
        "schemaVersion": 1,
        "outcome": "approved",
        "reasonCode": "allowed",
        "humanReason": "The action satisfies the configured policy.",
        "triggeringPolicyField": None,
        "checks": [],
        "evidence": {"decodedAction": None, "observations": {}, "sources": []},
        "policyVersion": 3,
        "latencyMs": 4,
        "dataFreshness": {"overall": "fresh", "sources": []},
        "trust": {"level": "high", "notes": None},
        "redaction": {"redacted": False, "fields": []},
        "usdNotional": None,
        "timestamp": "2026-07-20T12:00:00.000Z",
    }
    verdict.update(overrides)
    return verdict


def json_response(status, payload):
    return guardian.HttpResponse(status, json.dumps(payload).encode("utf-8"))


def make_handler(request_hash, verdict):
    class Handler(BaseHTTPRequestHandler):
        def _send(self, status, payload):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("content-type", "application/json")
            self.send_header("content-length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_POST(self):  # noqa: N802 - BaseHTTPRequestHandler naming
            if self.headers.get("x-api-key") != API_KEY:
                self._send(401, {})
                return
            self.rfile.read(int(self.headers.get("content-length") or 0))
            if self.path == "/transactions":
                self._send(201, {"requestHash": request_hash})
                return
            self._send(404, {})

        def do_GET(self):  # noqa: N802 - BaseHTTPRequestHandler naming
            if self.headers.get("x-api-key") != API_KEY:
                self._send(401, {})
                return
            if self.path == f"/transactions/{request_hash}/approval-status":
                self._send(200, {"verdict": verdict})
                return
            self._send(404, {})

        def log_message(self, *args):
            pass

    return Handler


class GuardianExampleTest(unittest.TestCase):
    def run_cli(self, request_hash, verdict):
        server = HTTPServer(("127.0.0.1", 0), make_handler(request_hash, verdict))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(server.shutdown)

        env = dict(os.environ)
        env["NAVA_BASE_URL"] = f"http://127.0.0.1:{server.server_address[1]}"
        env["NAVA_AGENT_API_KEY"] = API_KEY
        return subprocess.run(
            [sys.executable, SCRIPT],
            cwd=EXAMPLE_DIR,
            env=env,
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )

    def test_fails_closed_when_required_environment_variables_are_missing(self):
        result = subprocess.run(
            [sys.executable, SCRIPT],
            cwd=EXAMPLE_DIR,
            env={"PATH": os.environ.get("PATH", "")},
            capture_output=True,
            text=True,
            check=False,
        )

        self.assertEqual(result.returncode, 1)
        self.assertIn("Missing NAVA_BASE_URL and NAVA_AGENT_API_KEY", result.stderr)

    def test_submits_the_supported_policy_arbiter_request_shape_with_an_agent_key(self):
        captured = {}
        request_hash = "0x" + "ab" * 32

        def transport(url, *, method, headers, body=None, timeout=None):
            captured.update(url=url, method=method, headers=headers, body=body)
            return json_response(201, {"requestHash": request_hash})

        proposed_action = {
            "escrowAddress": "0x" + "11" * 20,
            "prompt": "Swap a placeholder amount using the configured policy.",
            "proposedTx": {
                "protocol": "uniswap",
                "chainId": 11155111,
                "to": "0x" + "22" * 20,
                "data": "0x",
                "value": "0x0",
            },
            "arbiter": "policy",
        }

        self.assertEqual(
            guardian.submit_action(
                base_url="https://nava.example.test/",
                api_key=API_KEY,
                proposed_action=proposed_action,
                transport=transport,
            ),
            request_hash,
        )
        self.assertEqual(captured["url"], "https://nava.example.test/transactions")
        self.assertEqual(captured["method"], "POST")
        self.assertEqual(captured["headers"]["x-api-key"], API_KEY)
        self.assertEqual(json.loads(captured["body"]), proposed_action)

    def test_fails_closed_when_submission_does_not_return_a_request_hash(self):
        with self.assertRaisesRegex(ValueError, "malformed response"):
            guardian.submit_action(
                base_url="https://nava.example.test",
                api_key=API_KEY,
                proposed_action={},
                transport=lambda *a, **k: json_response(
                    201, {"requestHash": "not-a-hash"}
                ),
            )

    def test_polls_verdict_only_status_envelopes_with_bounded_backoff(self):
        request_hash = "0x" + "cd" * 32
        responses = [
            guardian.HttpResponse(503),
            json_response(200, {"verdict": None}),
            json_response(
                200,
                {
                    "verdict": verdict_fixture(
                        outcome="pending",
                        reasonCode="pending",
                        humanReason="Evaluation is in progress.",
                        policyVersion=None,
                    )
                },
            ),
            json_response(200, {"verdict": verdict_fixture()}),
        ]
        requests = []
        delays = []

        def transport(url, *, method, headers, body=None, timeout=None):
            requests.append({"url": url, "headers": headers})
            return responses.pop(0)

        verdict = guardian.wait_for_verdict(
            base_url="https://nava.example.test",
            api_key=API_KEY,
            request_hash=request_hash,
            transport=transport,
            max_attempts=4,
            initial_delay_ms=10,
            max_delay_ms=25,
            sleep_fn=delays.append,
        )

        self.assertEqual(verdict["outcome"], "approved")
        self.assertEqual(delays, [10, 20, 25])
        self.assertEqual(len(requests), 4)
        self.assertEqual(
            requests[0]["url"],
            f"https://nava.example.test/transactions/{request_hash}/approval-status",
        )
        self.assertEqual(requests[0]["headers"]["x-api-key"], API_KEY)

    def test_runs_end_to_end_and_prints_only_the_hash_outcome_and_reason(self):
        request_hash = "0x" + "ef" * 32
        result = self.run_cli(request_hash, verdict_fixture())

        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stderr, "")
        self.assertEqual(
            result.stdout,
            f"requestHash: {request_hash}\n"
            "outcome: approved\n"
            "reason: allowed | The action satisfies the configured policy.\n",
        )
        self.assertNotIn(API_KEY, result.stdout)

    def test_surfaces_the_rejection_reason_and_triggering_policy_field(self):
        request_hash = "0x" + "fe" * 32
        verdict = verdict_fixture(
            outcome="rejected",
            reasonCode="chain_not_allowed",
            humanReason="The proposed chain is not allowed.",
            triggeringPolicyField="venues.uniswap.chainAllowlist",
            checks=[
                {
                    "checkId": "chain",
                    "status": "failed",
                    "code": "chain_not_allowed",
                    "humanReason": "The proposed chain is not allowed.",
                    "triggeringPolicyField": "venues.uniswap.chainAllowlist",
                }
            ],
        )
        result = self.run_cli(request_hash, verdict)

        self.assertEqual(result.returncode, 2)
        self.assertEqual(result.stderr, "")
        self.assertEqual(
            result.stdout,
            f"requestHash: {request_hash}\n"
            "outcome: rejected\n"
            "reason: chain_not_allowed | The proposed chain is not allowed. | "
            "policy field: venues.uniswap.chainAllowlist\n",
        )
        self.assertNotIn(API_KEY, result.stdout)

    def test_fails_closed_on_a_malformed_status_envelope(self):
        with self.assertRaisesRegex(ValueError, "malformed status envelope"):
            guardian.wait_for_verdict(
                base_url="https://nava.example.test",
                api_key=API_KEY,
                request_hash="0x" + "01" * 32,
                transport=lambda *a, **k: json_response(200, []),
                max_attempts=1,
                sleep_fn=lambda delay_ms: None,
            )

    def test_fails_closed_when_terminal_outcome_and_reason_code_disagree(self):
        with self.assertRaisesRegex(ValueError, "malformed verdict"):
            guardian.wait_for_verdict(
                base_url="https://nava.example.test",
                api_key=API_KEY,
                request_hash="0x" + "02" * 32,
                transport=lambda *a, **k: json_response(
                    200,
                    {
                        "verdict": verdict_fixture(
                            outcome="approved",
                            reasonCode="chain_not_allowed",
                            humanReason="Inconsistent placeholder verdict.",
                            triggeringPolicyField="venues.uniswap.chainAllowlist",
                        )
                    },
                ),
                max_attempts=1,
                sleep_fn=lambda delay_ms: None,
            )

    def test_fails_closed_on_an_approved_verdict_missing_canonical_fields(self):
        with self.assertRaisesRegex(ValueError, "malformed verdict"):
            guardian.wait_for_verdict(
                base_url="https://nava.example.test",
                api_key=API_KEY,
                request_hash="0x" + "05" * 32,
                transport=lambda *a, **k: json_response(
                    200,
                    {
                        "verdict": {
                            "schemaVersion": 1,
                            "outcome": "approved",
                            "reasonCode": "allowed",
                            "humanReason": "Plausible but incomplete.",
                            "triggeringPolicyField": None,
                        }
                    },
                ),
                max_attempts=1,
                sleep_fn=lambda delay_ms: None,
            )

    def test_fails_closed_after_the_bounded_polling_attempts_are_exhausted(self):
        attempts = []

        def transport(*args, **kwargs):
            attempts.append(1)
            return json_response(
                200,
                {
                    "verdict": verdict_fixture(
                        outcome="pending",
                        reasonCode="pending",
                        humanReason="Evaluation is in progress.",
                        policyVersion=None,
                    )
                },
            )

        with self.assertRaisesRegex(ValueError, "No terminal verdict after 2 attempts"):
            guardian.wait_for_verdict(
                base_url="https://nava.example.test",
                api_key=API_KEY,
                request_hash="0x" + "03" * 32,
                transport=transport,
                max_attempts=2,
                initial_delay_ms=1,
                max_delay_ms=1,
                sleep_fn=lambda delay_ms: None,
            )
        self.assertEqual(len(attempts), 2)

    def test_honors_an_expired_deadline_before_polling(self):
        def transport(*args, **kwargs):
            raise AssertionError("transport should not run")

        with self.assertRaisesRegex(TimeoutError, "Guardian request timed out"):
            guardian.wait_for_verdict(
                base_url="https://nava.example.test",
                api_key=API_KEY,
                request_hash="0x" + "04" * 32,
                transport=transport,
                deadline=time.monotonic() - 1,
            )


if __name__ == "__main__":
    unittest.main()
