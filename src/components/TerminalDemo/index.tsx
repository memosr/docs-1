import { useState, useEffect, useCallback, useRef } from 'react';
import styles from './TerminalDemo.module.css';

/* ─── Types ─────────────────────────────────────────────────── */

type LineKind =
  | { type: 'prompt'; text: string }
  | { type: 'text'; text: string; className?: string }
  | { type: 'typing'; text: string }
  | { type: 'spinner'; label: string }
  | { type: 'check'; text: string }
  | { type: 'badge' }
  | { type: 'cursor' };

interface Step {
  lines: LineKind[];
  duration: number;
}

/* ─── Static install content (top terminal) ─────────────────── */

const installLines: LineKind[] = [
  { type: 'prompt', text: 'npm install @navalabs/execution-escrow' },
  { type: 'text', text: 'added 12 packages in 1.8s', className: 'dim' },
  { type: 'check', text: 'installed @navalabs/execution-escrow@2.1.0' },
  { type: 'text', text: '' },
  { type: 'cursor' },
];

/* ─── Agent demo loop (bottom terminal) ─────────────────────── */

const agentLoop: Step[] = [
  // 1 — user prompt
  {
    lines: [
      { type: 'badge' },
      { type: 'typing', text: 'Swap 2 ETH for USDC on Uniswap at best price' },
    ],
    duration: 2200,
  },
  // 2 — analyzing
  {
    lines: [
      { type: 'badge' },
      { type: 'prompt', text: 'Swap 2 ETH for USDC on Uniswap at best price' },
      { type: 'spinner', label: 'Analyzing DEX routes...' },
    ],
    duration: 1400,
  },
  // 3 — transaction proposed
  {
    lines: [
      { type: 'badge' },
      { type: 'prompt', text: 'Swap 2 ETH for USDC on Uniswap at best price' },
      { type: 'check', text: 'Route: ETH → USDC (Uniswap V3 0.05%)' },
      { type: 'text', text: '  6,842.18 USDC · slippage 0.12%', className: 'dim' },
      { type: 'text', text: '  Proposed → Execution Escrow', className: 'accent' },
      { type: 'spinner', label: 'Submitting to Nava verification...' },
    ],
    duration: 1800,
  },
  // 4 — Arbiter verifying
  {
    lines: [
      { type: 'badge' },
      { type: 'prompt', text: 'Swap 2 ETH for USDC on Uniswap at best price' },
      { type: 'check', text: 'Route: ETH → USDC (Uniswap V3 0.05%)' },
      { type: 'text', text: '  ┌─ Arbiter Verification ─────────────────┐', className: 'accent' },
      { type: 'check', text: '  │  Intent alignment verified' },
      { type: 'check', text: '  │  Slippage within threshold' },
      { type: 'spinner', label: '  │  Contract safety scan...' },
    ],
    duration: 1400,
  },
  // 5 — all checks pass
  {
    lines: [
      { type: 'badge' },
      { type: 'prompt', text: 'Swap 2 ETH for USDC on Uniswap at best price' },
      { type: 'check', text: 'Route: ETH → USDC (Uniswap V3 0.05%)' },
      { type: 'text', text: '  ┌─ Arbiter Verification ─────────────────┐', className: 'accent' },
      { type: 'check', text: '  │  Intent alignment verified' },
      { type: 'check', text: '  │  Slippage within threshold' },
      { type: 'check', text: '  │  Contract safety passed' },
      { type: 'check', text: '  │  GoT consensus: APPROVE' },
      { type: 'text', text: '  └──────────────────────────────────────┘', className: 'accent' },
      { type: 'spinner', label: 'Executing on-chain...' },
    ],
    duration: 1600,
  },
  // 6 — executed
  {
    lines: [
      { type: 'badge' },
      { type: 'prompt', text: 'Swap 2 ETH for USDC on Uniswap at best price' },
      { type: 'check', text: 'Route: ETH → USDC (Uniswap V3 0.05%)' },
      { type: 'text', text: '  ┌─ Arbiter Verification ─────────────────┐', className: 'accent' },
      { type: 'check', text: '  │  Intent alignment verified' },
      { type: 'check', text: '  │  Slippage within threshold' },
      { type: 'check', text: '  │  Contract safety passed' },
      { type: 'check', text: '  │  GoT consensus: APPROVE' },
      { type: 'text', text: '  └──────────────────────────────────────┘', className: 'accent' },
      { type: 'check', text: 'Executed — 6,842.18 USDC received' },
      { type: 'text', text: '  tx: 0x8f3a...c41d', className: 'dim' },
      { type: 'cursor' },
    ],
    duration: 3500,
  },
];

/* ─── Stable key for a line (prevents unnecessary remounts) ── */

function lineKey(line: LineKind, i: number): string {
  switch (line.type) {
    case 'prompt': return `prompt-${line.text}`;
    case 'text': return `text-${i}-${line.text}`;
    case 'typing': return `typing`;
    case 'spinner': return `spinner`;
    case 'check': return `check-${line.text}`;
    case 'badge': return `badge`;
    case 'cursor': return `cursor`;
    default: return `line-${i}`;
  }
}

/* ─── Typing animation hook ─────────────────────────────────── */

function useTyping(text: string, speed = 35) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setDone(false);
    if (!text) return;

    let i = 0;
    const iv = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(iv);
        setDone(true);
      }
    }, speed);

    return () => clearInterval(iv);
  }, [text, speed]);

  return { displayed, done };
}

/* ─── Line renderer ─────────────────────────────────────────── */

function TerminalLine({ line }: { line: LineKind }) {
  switch (line.type) {
    case 'prompt':
      return (
        <div className={styles.line}>
          <span className={styles.prompt}>{'>'}</span>
          <span className={styles.text}>{line.text}</span>
        </div>
      );

    case 'text': {
      const cls = line.className ? styles[line.className] : styles.text;
      if (!line.text) return <div className={styles.line}>{'\u00A0'}</div>;
      return (
        <div className={styles.line}>
          <span className={cls}>{line.text}</span>
        </div>
      );
    }

    case 'typing':
      return <TypingLine text={line.text} />;

    case 'spinner':
      return (
        <div className={styles.line}>
          <span className={styles.spinner}>
            <span className={styles.spinnerDots}>
              <span /><span /><span />
            </span>
            <span>{line.label}</span>
          </span>
        </div>
      );

    case 'check':
      return (
        <div className={styles.line}>
          <span className={styles.check}>✓</span>
          <span className={styles.text}>{line.text}</span>
        </div>
      );

    case 'badge':
      return (
        <div className={styles.agentBadge}>
          <span className={styles.agentIcon}>◆</span>
          <span>your-trading-agent</span>
        </div>
      );

    case 'cursor':
      return (
        <div className={styles.line}>
          <span className={styles.prompt}>{'>'}</span>
          <span className={styles.cursor} />
        </div>
      );

    default:
      return null;
  }
}

function TypingLine({ text }: { text: string }) {
  const { displayed, done } = useTyping(text, 30);
  return (
    <div className={styles.line}>
      <span className={styles.prompt}>{'>'}</span>
      <span className={`${styles.typingText} ${done ? styles.done : ''}`}>
        {displayed}
      </span>
    </div>
  );
}

/* ─── Sequencer hook ────────────────────────────────────────── */

function useSequence(steps: Step[], loop: boolean, startDelay = 0) {
  const [index, setIndex] = useState(-1);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const advance = useCallback(() => {
    setIndex((prev) => {
      const next = prev + 1;
      if (next >= steps.length) {
        return loop ? 0 : prev;
      }
      return next;
    });
  }, [steps.length, loop]);

  useEffect(() => {
    const start = setTimeout(() => {
      setIndex(0);
    }, startDelay);
    return () => clearTimeout(start);
  }, [startDelay]);

  useEffect(() => {
    if (index < 0 || index >= steps.length) return;

    timerRef.current = setTimeout(() => {
      advance();
    }, steps[index].duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [index, steps, advance]);

  const currentStep = index >= 0 && index < steps.length ? steps[index] : null;
  return { currentStep, index };
}

/* ─── Main component ────────────────────────────────────────── */

export default function TerminalDemo() {
  const agent = useSequence(agentLoop, true, 800);

  return (
    <div className={styles.wrapper}>
      {/* ── Top terminal: static install ── */}
      <div className={styles.terminal}>
        <div className={styles.terminalHeader}>
          <div className={styles.dots}>
            <span /><span /><span />
          </div>
        </div>
        <div className={styles.bodyInstall}>
          {installLines.map((line, i) => (
            <TerminalLine key={`install-${i}`} line={line} />
          ))}
        </div>
      </div>

      {/* ── Bottom terminal: agent loop ── */}
      <div className={styles.terminal}>
        <div className={styles.terminalHeader}>
          <div className={styles.dots}>
            <span /><span /><span />
          </div>
        </div>
        <div className={styles.bodyAgent}>
          {agent.currentStep?.lines.map((line, i) => (
            <TerminalLine key={lineKey(line, i)} line={line} />
          ))}
          {!agent.currentStep && (
            <div className={styles.line}>
              <span className={styles.spinner}>
                <span className={styles.spinnerDots}>
                  <span /><span /><span />
                </span>
                <span>Initializing agent...</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
