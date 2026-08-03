"""Nava Guardian Python example [Developer Preview].

Submits a placeholder structured action to Nava Service, then polls for a
terminal Nava Guardian verdict with bounded exponential backoff and a
30-second deadline. Standard library only.
"""

from __future__ import annotations

import json
import math
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from urllib.parse import quote

# #region guardian-submit
PROPOSED_ACTION = {
    # Replace both placeholder addresses and the action data before use.
    "escrowAddress": "0x1111111111111111111111111111111111111111",
    "prompt": "Swap a placeholder amount using the configured policy.",
    "proposedTx": {
        "protocol": "uniswap",
        "chainId": 11155111,
        "to": "0x2222222222222222222222222222222222222222",
        "data": "0x",
        "value": "0x0",
    },
    "arbiter": "policy",
}

REQUEST_HASH_PATTERN = re.compile(r"^0x[0-9a-fA-F]{64}$")


class HttpResponse:
    """Minimal response envelope shared by the default and injected transports."""

    __slots__ = ("status", "payload")

    def __init__(self, status: int, payload: bytes = b"") -> None:
        self.status = status
        self.payload = payload

    @property
    def ok(self) -> bool:
        return 200 <= self.status < 300

    def json(self):
        return json.loads(self.payload)


def http_transport(url, *, method, headers, body=None, timeout=None) -> HttpResponse:
    """Default transport. Mirrors fetch by returning non-2xx instead of raising."""
    request = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return HttpResponse(response.status, response.read())
    except urllib.error.HTTPError as error:
        return HttpResponse(error.code, error.read())


def _remaining_timeout(deadline):
    if deadline is None:
        return None
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise TimeoutError("Guardian request timed out")
    return remaining


def submit_action(
    *,
    base_url,
    api_key,
    proposed_action,
    transport=http_transport,
    deadline=None,
):
    response = transport(
        f"{base_url.rstrip('/')}/transactions",
        method="POST",
        headers={"content-type": "application/json", "x-api-key": api_key},
        body=json.dumps(proposed_action).encode("utf-8"),
        timeout=_remaining_timeout(deadline),
    )

    if not response.ok:
        raise ValueError(f"Submission failed with HTTP {response.status}")

    try:
        body = response.json()
    except (ValueError, UnicodeDecodeError) as error:
        raise ValueError("Submission returned a malformed response") from error

    if not isinstance(body, dict):
        raise ValueError("Submission returned a malformed response")

    request_hash = body.get("requestHash")
    if not isinstance(request_hash, str) or not REQUEST_HASH_PATTERN.match(request_hash):
        raise ValueError("Submission returned a malformed response")
    return request_hash


# #endregion guardian-submit


# #region guardian-poll
OUTCOMES = frozenset({"pending", "approved", "rejected"})
VIOLATION_CODES = frozenset(
    {
        "decode_failure",
        "data_unavailable",
        "venue_not_allowed",
        "chain_not_allowed",
        "recipient_not_allowed",
        "asset_not_in_universe",
        "sanctioned_address",
        "side_not_allowed",
        "no_slippage_guard",
        "no_execution_price_bound",
        "sink_recipient",
        "per_tx_cap_exceeded",
        "leverage_cap_exceeded",
        "contract_or_selector_not_allowed",
    }
)
REASON_CODES = VIOLATION_CODES | {"allowed", "pending"}
CHECK_IDS = frozenset(
    {
        "venue",
        "chain",
        "recipient",
        "asset",
        "sanctions",
        "side",
        "slippage_guard",
        "execution_price_bound",
        "sink_recipient",
        "per_tx_cap",
        "leverage",
        "contract_selector",
    }
)

TIMESTAMP_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$")


def _is_object(value) -> bool:
    return isinstance(value, dict)


def _has_exact_keys(value, keys) -> bool:
    return _is_object(value) and len(value) == len(keys) and all(k in value for k in keys)


def _is_nullable_string(value) -> bool:
    return value is None or isinstance(value, str)


def _is_integer(value) -> bool:
    # bool is a subclass of int in Python and must not pass an integer check.
    return isinstance(value, int) and not isinstance(value, bool)


def _is_iso_timestamp(value) -> bool:
    if not isinstance(value, str) or not TIMESTAMP_PATTERN.match(value):
        return False
    layout = "%Y-%m-%dT%H:%M:%S.%fZ" if "." in value else "%Y-%m-%dT%H:%M:%SZ"
    try:
        datetime.strptime(value, layout)
    except ValueError:
        return False
    return True


def _is_check_result(check) -> bool:
    if not _has_exact_keys(
        check, ("checkId", "status", "code", "humanReason", "triggeringPolicyField")
    ):
        return False
    return (
        check["checkId"] in CHECK_IDS
        and check["status"] in ("passed", "failed", "not_checked")
        and (check["code"] is None or check["code"] in VIOLATION_CODES)
        and isinstance(check["humanReason"], str)
        and _is_nullable_string(check["triggeringPolicyField"])
    )


def _is_freshness_source(source) -> bool:
    if not _has_exact_keys(source, ("source", "status", "asOf", "ageMs")):
        return False
    return (
        isinstance(source["source"], str)
        and source["status"] in ("fresh", "cached")
        and _is_iso_timestamp(source["asOf"])
        and _is_integer(source["ageMs"])
        and source["ageMs"] >= 0
    )


def is_complete_verdict(verdict) -> bool:
    if not _has_exact_keys(
        verdict,
        (
            "schemaVersion",
            "outcome",
            "reasonCode",
            "humanReason",
            "triggeringPolicyField",
            "checks",
            "evidence",
            "policyVersion",
            "latencyMs",
            "dataFreshness",
            "trust",
            "redaction",
            "usdNotional",
            "timestamp",
        ),
    ):
        return False

    if isinstance(verdict["schemaVersion"], bool) or verdict["schemaVersion"] != 1:
        return False
    if verdict["outcome"] not in OUTCOMES or verdict["reasonCode"] not in REASON_CODES:
        return False
    if not isinstance(verdict["humanReason"], str):
        return False
    if not _is_nullable_string(verdict["triggeringPolicyField"]):
        return False

    checks = verdict["checks"]
    if not isinstance(checks, list) or not all(_is_check_result(c) for c in checks):
        return False

    evidence = verdict["evidence"]
    if not _has_exact_keys(evidence, ("decodedAction", "observations", "sources")):
        return False
    if not (evidence["decodedAction"] is None or _is_object(evidence["decodedAction"])):
        return False
    if not _is_object(evidence["observations"]):
        return False
    if not isinstance(evidence["sources"], list) or not all(
        isinstance(s, str) for s in evidence["sources"]
    ):
        return False

    if not (verdict["policyVersion"] is None or _is_integer(verdict["policyVersion"])):
        return False
    if not _is_integer(verdict["latencyMs"]) or verdict["latencyMs"] < 0:
        return False

    freshness = verdict["dataFreshness"]
    if not _has_exact_keys(freshness, ("overall", "sources")):
        return False
    if freshness["overall"] not in ("fresh", "cached", "mixed"):
        return False
    if not isinstance(freshness["sources"], list) or not all(
        _is_freshness_source(s) for s in freshness["sources"]
    ):
        return False

    trust = verdict["trust"]
    if not _has_exact_keys(trust, ("level", "notes")):
        return False
    if trust["level"] not in ("high", "medium", "low"):
        return False
    if not _is_nullable_string(trust["notes"]):
        return False

    redaction = verdict["redaction"]
    if not _has_exact_keys(redaction, ("redacted", "fields")):
        return False
    if not isinstance(redaction["redacted"], bool):
        return False
    if not isinstance(redaction["fields"], list) or not all(
        isinstance(f, str) for f in redaction["fields"]
    ):
        return False

    usd_notional = verdict["usdNotional"]
    if usd_notional is not None:
        if isinstance(usd_notional, bool) or not isinstance(usd_notional, (int, float)):
            return False
        if not math.isfinite(usd_notional) or usd_notional < 0:
            return False

    if not _is_iso_timestamp(verdict["timestamp"]):
        return False

    if verdict["outcome"] == "approved":
        return verdict["reasonCode"] == "allowed"
    if verdict["outcome"] == "pending":
        return verdict["reasonCode"] == "pending"
    if verdict["reasonCode"] not in VIOLATION_CODES:
        return False
    if verdict["reasonCode"] in ("decode_failure", "data_unavailable"):
        return True
    return any(
        c["status"] == "failed" and c["code"] == verdict["reasonCode"] for c in checks
    )


def _default_sleep(delay_ms):
    time.sleep(delay_ms / 1000)


def wait_for_verdict(
    *,
    base_url,
    api_key,
    request_hash,
    transport=http_transport,
    deadline=None,
    max_attempts=6,
    initial_delay_ms=1_000,
    max_delay_ms=8_000,
    sleep_fn=_default_sleep,
):
    status_url = (
        f"{base_url.rstrip('/')}/transactions/"
        f"{quote(request_hash, safe='')}/approval-status"
    )

    for attempt in range(max_attempts):
        response = transport(
            status_url,
            method="GET",
            headers={"x-api-key": api_key},
            timeout=_remaining_timeout(deadline),
        )

        should_retry = response.status == 429 or response.status >= 500
        if response.ok:
            try:
                body = response.json()
            except (ValueError, UnicodeDecodeError) as error:
                raise ValueError("Status endpoint returned malformed JSON") from error

            if not _is_object(body):
                raise ValueError("Status endpoint returned a malformed status envelope")

            verdict = body.get("verdict")
            if verdict is None:
                should_retry = True
            else:
                if not is_complete_verdict(verdict):
                    raise ValueError("Status endpoint returned a malformed verdict")
                if verdict["outcome"] == "pending":
                    should_retry = True
                else:
                    return verdict
        elif not should_retry:
            raise ValueError(f"Status request failed with HTTP {response.status}")

        if attempt == max_attempts - 1:
            break
        sleep_fn(min(initial_delay_ms * 2**attempt, max_delay_ms))

    raise ValueError(f"No terminal verdict after {max_attempts} attempts")


# #endregion guardian-poll


def main() -> int:
    required = ("NAVA_BASE_URL", "NAVA_AGENT_API_KEY")
    missing = [name for name in required if not (os.environ.get(name) or "").strip()]
    if missing:
        print(f"Missing {' and '.join(missing)}", file=sys.stderr)
        return 1

    base_url = os.environ["NAVA_BASE_URL"]
    api_key = os.environ["NAVA_AGENT_API_KEY"]
    deadline = time.monotonic() + 30
    request_hash = None

    try:
        request_hash = submit_action(
            base_url=base_url,
            api_key=api_key,
            proposed_action=PROPOSED_ACTION,
            deadline=deadline,
        )
        verdict = wait_for_verdict(
            base_url=base_url,
            api_key=api_key,
            request_hash=request_hash,
            deadline=deadline,
        )
    except Exception as error:  # noqa: BLE001 - the example must always fail closed
        if request_hash:
            print(f"requestHash: {request_hash}")
        print("outcome: unavailable")
        print(f"reason: {error if str(error) else 'Unknown error'}")
        return 1

    reason = [verdict["reasonCode"], verdict["humanReason"]]
    if verdict["outcome"] == "rejected" and verdict["triggeringPolicyField"] is not None:
        reason.append(f"policy field: {verdict['triggeringPolicyField']}")

    print(f"requestHash: {request_hash}")
    print(f"outcome: {verdict['outcome']}")
    print(f"reason: {' | '.join(reason)}")
    return 2 if verdict["outcome"] == "rejected" else 0


if __name__ == "__main__":
    sys.exit(main())
