'use client'

import type { ReactNode } from 'react'
import { useRef } from 'react'

type DiagramShellProps = {
  kicker: string
  title: string
  summary: string
  expandedLabel: string
  renderMap: (expanded: boolean) => ReactNode
  legend: Array<{ label: string; tone?: 'nava' | 'approved' | 'paused' }>
}

function DiagramShell({
  kicker,
  title,
  summary,
  expandedLabel,
  renderMap,
  legend,
}: DiagramShellProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
    <div className="nava-diagram nava-diagram--docs">
      <header className="nava-diagram__header">
        <div>
          <p className="nava-diagram__kicker">{kicker}</p>
          <h3>{title}</h3>
        </div>
        <button type="button" onClick={() => dialogRef.current?.showModal()}>
          Expand diagram <span aria-hidden="true">↗</span>
        </button>
      </header>

      <div className="nava-diagram__body">
        <p className="nava-diagram__summary">{summary}</p>
        {renderMap(false)}
      </div>

      <footer className="nava-diagram__legend" aria-label={`${title} legend`}>
        {legend.map((item) => (
          <span key={item.label}>
            <i
              className={`nava-diagram__legend-mark nava-diagram__legend-mark--${item.tone ?? 'nava'}`}
            ></i>
            {item.label}
          </span>
        ))}
      </footer>

      <dialog
        ref={dialogRef}
        className="nava-diagram-dialog"
        aria-label={expandedLabel}
      >
        <div className="nava-diagram-dialog__inner">
          <header>
            <div>
              <p className="nava-diagram__kicker">Expanded view</p>
              <h2>{title}</h2>
            </div>
            <button type="button" onClick={() => dialogRef.current?.close()}>
              Close expanded diagram <span aria-hidden="true">×</span>
            </button>
          </header>
          {renderMap(true)}
        </div>
      </dialog>
    </div>
  )
}

function SystemArchitectureMap({ expanded = false }: { expanded?: boolean }) {
  return (
    <div
      className="nava-system-map"
      data-expanded={expanded || undefined}
      role="img"
      aria-label="Nava system architecture organized into user, builder, verification, and external venue layers"
    >
      <section className="nava-system-map__layer">
        <header><span>01</span><small>User layer</small></header>
        <article className="nava-system-map__node">
          <small>Origin</small>
          <strong>User or dApp</strong>
          <p>Provides the instruction.</p>
        </article>
        <p className="nava-system-map__handoff">instruction ↓</p>
      </section>

      <section className="nava-system-map__layer">
        <header><span>02</span><small>Builder layer</small></header>
        <article className="nava-system-map__node">
          <small>Execution owner</small>
          <strong>Agent or integrating builder</strong>
          <p>Builds, signs, and submits the exact action.</p>
        </article>
        <p className="nava-system-map__handoff">structured proposed action ↓</p>
      </section>

      <section className="nava-system-map__layer nava-system-map__layer--nava">
        <header><span>03</span><small>Verification layer</small></header>
        <div className="nava-system-map__verification">
          <article className="nava-system-map__node">
            <small>Developer boundary</small>
            <strong>Nava Service</strong>
            <p>Routes the request and returns the verdict.</p>
          </article>
          <article className="nava-system-map__node nava-system-map__node--accent">
            <small>Deterministic evaluator</small>
            <strong>Nava Guardian</strong>
            <p>Resolves policy and evaluates checks.</p>
          </article>
          <aside className="nava-system-map__support">
            <small>Policy and evidence</small>
            <strong>Active policy</strong>
            <strong>Verdict metadata</strong>
          </aside>
        </div>
        <p className="nava-system-map__handoff">versioned verdict ↑</p>
      </section>

      <section className="nava-system-map__layer">
        <header><span>04</span><small>External venue</small></header>
        <article className="nava-system-map__node">
          <small>Approved path only</small>
          <strong>Supported protocol</strong>
          <p>Receives the signed action from the builder.</p>
        </article>
      </section>
    </div>
  )
}

type BrandedDocsDiagramProps = {
  kicker?: string
}

export function BrandedSystemArchitectureDiagram({
  kicker = 'Diagram',
}: BrandedDocsDiagramProps) {
  return (
    <DiagramShell
      kicker={kicker}
      title="Layered system architecture"
      summary="The same system, grouped by ownership with the policy loop exposed inside Nava's verification boundary."
      expandedLabel="Expanded system architecture diagram"
      renderMap={(expanded) => <SystemArchitectureMap expanded={expanded} />}
      legend={[
        { label: 'Nava-owned layer' },
        { label: 'Builder-owned execution', tone: 'approved' },
        { label: 'Trust boundary', tone: 'paused' },
      ]}
    />
  )
}

const transactionSteps = [
  ['01', 'User', 'Builder', 'Instruct the agent'],
  ['02', 'Builder', 'Builder', 'Build the structured action'],
  ['03', 'Builder', 'Nava Service', 'Submit proposed action'],
  ['04', 'Nava Service', 'Nava Guardian', 'Request policy verdict'],
  ['05', 'Nava Guardian', 'Verdict store', 'Evaluate checks and record evidence'],
  ['06', 'Nava Guardian', 'Builder', 'Return versioned verdict'],
  ['07', 'Builder', 'Venue', 'Sign and submit'],
] as const

function TransactionLifecycleMap({ expanded = false }: { expanded?: boolean }) {
  return (
    <div
      className="nava-sequence-map"
      data-expanded={expanded || undefined}
      role="img"
      aria-label="Seven-step Guardian transaction lifecycle from user instruction to approved venue submission"
    >
      <header className="nava-sequence-map__actors">
        <span>User</span>
        <span>Builder</span>
        <span>Nava</span>
        <span>Venue</span>
      </header>
      <div className="nava-sequence-map__steps">
        {transactionSteps.map(([number, from, to, action]) => (
          <article
            className={`nava-sequence-map__step${from.startsWith('Nava') ? ' nava-sequence-map__step--nava' : ''}${number === '07' ? ' nava-sequence-map__step--approved' : ''}`}
            key={number}
          >
            <span>{number}</span>
            <p><small>{from} → {to}</small><strong>{action}</strong></p>
          </article>
        ))}
      </div>
      <footer className="nava-sequence-map__outcomes">
        <span><small>Approved</small><strong>Continue exact action</strong></span>
        <span><small>Pending or rejected</small><strong>Keep action paused</strong></span>
      </footer>
    </div>
  )
}

export function BrandedTransactionLifecycleDiagram({
  kicker = 'Diagram',
}: BrandedDocsDiagramProps) {
  return (
    <DiagramShell
      kicker={kicker}
      title="Transaction lifecycle"
      summary="A numbered sequence keeps the primary path readable, then separates the execution decision into explicit outcomes."
      expandedLabel="Expanded transaction lifecycle diagram"
      renderMap={(expanded) => <TransactionLifecycleMap expanded={expanded} />}
      legend={[
        { label: 'Nava-owned step' },
        { label: 'Approved execution', tone: 'approved' },
        { label: 'Paused execution', tone: 'paused' },
      ]}
    />
  )
}

function VerdictLifecycleMap({ expanded = false }: { expanded?: boolean }) {
  return (
    <div
      className="nava-verdict-map"
      data-expanded={expanded || undefined}
      role="img"
      aria-label="Guardian verdict lifecycle from submitted action through deterministic evaluation to approved or rejected outcomes"
    >
      <div className="nava-verdict-map__pipeline">
        <article>
          <span>01</span>
          <small>Input</small>
          <strong>Proposed action</strong>
        </article>
        <article>
          <span>02</span>
          <small>Resolve</small>
          <strong>Active policy</strong>
        </article>
        <article className="nava-verdict-map__stage--accent">
          <span>03</span>
          <small>Evaluate</small>
          <strong>Deterministic checks</strong>
        </article>
        <article>
          <span>04</span>
          <small>Initial state</small>
          <strong>Pending verdict</strong>
        </article>
      </div>
      <section className="nava-verdict-map__terminal">
        <header>
          <small>Decision boundary</small>
          <strong>Terminal verdict</strong>
        </header>
        <div>
          <article className="nava-verdict-map__outcome nava-verdict-map__outcome--approved">
            <small>Approved</small>
            <strong>Exact action may continue</strong>
            <p>Reason codes and evidence remain attached.</p>
          </article>
          <article className="nava-verdict-map__outcome nava-verdict-map__outcome--rejected">
            <small>Rejected</small>
            <strong>Execution stays blocked</strong>
            <p>Reason codes and evidence explain the decision.</p>
          </article>
        </div>
      </section>
    </div>
  )
}

export function BrandedVerdictLifecycleDiagram({
  kicker = 'Diagram',
}: BrandedDocsDiagramProps) {
  return (
    <DiagramShell
      kicker={kicker}
      title="Compact verdict lifecycle"
      summary="The processing pipeline stays neutral; semantic color appears only where the terminal decision changes execution."
      expandedLabel="Expanded verdict lifecycle diagram"
      renderMap={(expanded) => <VerdictLifecycleMap expanded={expanded} />}
      legend={[
        { label: 'Guardian evaluation' },
        { label: 'Approved outcome', tone: 'approved' },
        { label: 'Rejected outcome', tone: 'paused' },
      ]}
    />
  )
}

function PaymentLifecycleMap({ expanded = false }: { expanded?: boolean }) {
  return (
    <div
      className="nava-payment-map"
      data-expanded={expanded || undefined}
      role="img"
      aria-label="Gateway payment lifecycle grouped into quote, verification, and settlement phases"
    >
      <section className="nava-payment-map__phase">
        <header><span>01</span><p><small>Payer + resource</small><strong>Quote and authorize</strong></p></header>
        <ol>
          <li>Request protected resource</li>
          <li>Return merchant and optional fee requirements</li>
          <li>Sign independent authorization(s)</li>
        </ol>
      </section>

      <section className="nava-payment-map__phase nava-payment-map__phase--nava">
        <header><span>02</span><p><small>Facilitator + Guardian</small><strong>Verify and decide</strong></p></header>
        <ol>
          <li>Verify exact x402 payment and quote binding</li>
          <li>Evaluate merchant payment against policy</li>
          <li>Return terminal outcome or unavailable</li>
        </ol>
        <aside><small>Independent fee path</small><strong>Settle verification fee after a terminal outcome</strong></aside>
      </section>

      <section className="nava-payment-map__phase">
        <header><span>03</span><p><small>Resource + Base</small><strong>Settle or fail closed</strong></p></header>
        <div className="nava-payment-map__branches">
          <article>
            <small>Approved</small>
            <strong>Merchant settlement</strong>
            <p>Consume approval, settle once, return <code>200</code>.</p>
          </article>
          <article>
            <small>Rejected / timeout / error</small>
            <strong>Do not settle merchant payment</strong>
            <p>Return <code>402</code> or a fail-closed error.</p>
          </article>
        </div>
      </section>
    </div>
  )
}

export function BrandedPaymentLifecycleDiagram({
  kicker = 'Diagram',
}: BrandedDocsDiagramProps) {
  return (
    <DiagramShell
      kicker={kicker}
      title="Gateway payment lifecycle"
      summary="Three phases separate authorization, policy verification, and settlement so the two independent payments cannot be confused."
      expandedLabel="Expanded payment lifecycle diagram"
      renderMap={(expanded) => <PaymentLifecycleMap expanded={expanded} />}
      legend={[
        { label: 'Nava verification phase' },
        { label: 'Merchant settlement', tone: 'approved' },
        { label: 'Fail-closed path', tone: 'paused' },
      ]}
    />
  )
}
