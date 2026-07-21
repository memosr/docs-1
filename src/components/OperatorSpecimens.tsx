'use client'

import { useState, type ReactNode } from 'react'

type AppSection = 'dashboard' | 'verifications' | 'settings' | 'none'

function ProductFrame({
  active = 'none',
  children,
  showAgents = false,
  title,
}: {
  active?: AppSection
  children: ReactNode
  showAgents?: boolean
  title: string
}) {
  return (
    <section className="guardian-preview" aria-label={`${title} product preview`}>
      <div className="guardian-app">
        <aside className="guardian-app__sidebar" aria-hidden="true">
          <img src="/img/nava-lockup.svg" alt="" />
          <div className="guardian-app__nav">
            <span className={active === 'dashboard' ? 'is-active' : undefined}>
              <i>▦</i> Dashboard
            </span>
            <span className={active === 'verifications' ? 'is-active' : undefined}>
              <i>▤</i> Verifications
            </span>
            <span className={active === 'settings' ? 'is-active' : undefined}>
              <i>☷</i> Settings
            </span>
          </div>
          {showAgents && (
            <div className="guardian-app__agents">
              <strong>Agents</strong>
              <span>Agent_longName_2… <i className="is-approved" /></span>
              <span>Ares_HL_Agro2 <i className="is-rejected" /></span>
              <span>Atlas_2026-06 <i className="is-pending" /></span>
              <span>Orion_Uni <i className="is-approved" /></span>
            </div>
          )}
          <span className="guardian-app__logout">↪ Log Out</span>
        </aside>
        <div className="guardian-app__main">{children}</div>
      </div>
      <p className="guardian-preview__caption">
        Simplified Nava Guardian interface · Example data · No API calls
      </p>
    </section>
  )
}

function PageHeading({
  description,
  eyebrow,
  title,
}: {
  description: string
  eyebrow: string
  title: string
}) {
  return (
    <header className="guardian-ui-heading">
      <span>{eyebrow}</span>
      <h3>{title}</h3>
      <p>{description}</p>
    </header>
  )
}

function MiniStepper({ active }: { active: 0 | 1 | 2 }) {
  return (
    <ol className="guardian-stepper" aria-label="Onboarding progress">
      {['Register Agent', 'Configure Policy', 'Review'].map((label, index) => (
        <li
          className={index === active ? 'is-active' : index < active ? 'is-complete' : undefined}
          key={label}
        >
          <span>{index < active ? '✓' : index + 1}</span>
          <strong>{label}</strong>
        </li>
      ))}
    </ol>
  )
}

function VisualField({
  helper,
  label,
  value,
}: {
  helper?: string
  label: string
  value: ReactNode
}) {
  return (
    <div className="guardian-ui-field">
      <span>{label}</span>
      <strong>{value}</strong>
      {helper && <small>{helper}</small>}
    </div>
  )
}

function WalletRow({
  address,
  index,
}: {
  address: string
  index: number
}) {
  return (
    <div className="guardian-ui-wallet">
      <i className={`guardian-ui-wallet__avatar guardian-ui-wallet__avatar--${index}`} />
      <span>
        <strong>Wallet {index}</strong>
        <code>{address}</code>
      </span>
      <span className="guardian-ui-wallet__actions" aria-hidden="true">✎　⌫</span>
    </div>
  )
}

function ActionBar({ back = false, label = 'Continue' }: { back?: boolean; label?: string }) {
  return (
    <div className="guardian-ui-actions" aria-hidden="true">
      {back ? <span>‹　Back</span> : <span />}
      <strong>{label}　›</strong>
    </div>
  )
}

export function RegistrationSpecimen() {
  return (
    <ProductFrame title="Register your agent">
      <div className="guardian-onboarding">
        <MiniStepper active={0} />
        <div className="guardian-ui-divider" />
        <div className="guardian-onboarding__body">
          <PageHeading
            eyebrow="New agent"
            title="Register your agent"
            description="Name your agent, choose a mode, and link all the wallets it controls."
          />
          <section className="guardian-ui-card guardian-registration-card">
            <VisualField
              label="Agent name"
              value="Atlas_2026-06"
              helper="A clear label you will use to identify this agent later."
            />
            <div className="guardian-ui-section-heading">
              <h4>Connect Wallets</h4>
              <p>
                Attach any wallets this agent controls. Nava watches each one to verify
                actions sent from this agent.
              </p>
            </div>
            <VisualField
              label="Add a wallet"
              value={<span className="is-placeholder">0x…</span>}
              helper="Paste in a wallet public address."
            />
            <div className="guardian-ui-wallets">
              <span>Attached wallets · 2</span>
              <WalletRow index={1} address="0x6AE1E89b5f58353Aba1CFd3aFB70855b7ee04E7b" />
              <WalletRow index={2} address="0xBf48a70b6fDCA12f3Af2558e99496777AA002E38" />
            </div>
          </section>
        </div>
        <ActionBar />
      </div>
    </ProductFrame>
  )
}

const policyTemplates = {
  perp: {
    title: 'Perp trader',
    venue: 'Hyperliquid',
    description: 'Rigorous checks focused on limiting the risk of high-stakes perpetuals.',
  },
  spot: {
    title: 'Spot swapper',
    venue: 'Uniswap v3',
    description: 'Focused on preventing the potential downsides of trading on visible platforms.',
  },
} as const

export function PolicySpecimen() {
  const [template, setTemplate] = useState<keyof typeof policyTemplates>('spot')

  return (
    <ProductFrame title="Configure your policy">
      <div className="guardian-onboarding">
        <MiniStepper active={1} />
        <div className="guardian-ui-divider" />
        <div className="guardian-onboarding__body">
          <PageHeading
            eyebrow="Create policy"
            title="Configure your policy"
            description="Start from a template, then tune the limits for each check."
          />
          <section className="guardian-ui-template-section">
            <h4>Pick a starting template</h4>
            <div className="guardian-template-picker" aria-label="Example policy template">
              {Object.entries(policyTemplates).map(([id, item]) => (
                <button
                  aria-pressed={template === id}
                  className={template === id ? 'is-selected' : undefined}
                  key={id}
                  onClick={() => setTemplate(id as keyof typeof policyTemplates)}
                  type="button"
                >
                  <i>{id === 'spot' ? 'U' : 'H'}</i>
                  {template === id && <em>✓ Selected</em>}
                  <strong>{item.title}</strong>
                  <span>{item.venue}</span>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
          </section>
          <div className="guardian-ui-divider" />
          <section className="guardian-ui-limit-section" aria-live="polite">
            <div className="guardian-ui-section-heading">
              <h4>Customize check limits</h4>
              <p>Modify the parameters of this policy to match your risk tolerance and portfolio size.</p>
            </div>
            <div className="guardian-ui-card guardian-policy-form">
              {template === 'spot' ? (
                <>
                  <VisualField
                    label="Per-transaction cap"
                    value="500"
                    helper="The maximum value of a single transaction from this agent (in USD)."
                  />
                  <div className="guardian-policy-form__pair">
                    <VisualField
                      label="Per-period spend cap"
                      value={<span className="is-placeholder">$　Enter amount (in USD)</span>}
                      helper="The maximum spend amount allowed per period."
                    />
                    <VisualField label="Period type" value="Per day　⌄" />
                  </div>
                  <VisualField
                    label="White-listed recipients (optional)"
                    value={<span className="is-placeholder">Add one or more wallet addresses　✓</span>}
                    helper="Add additional addresses to the recipient allowlist."
                  />
                  <div className="guardian-ui-allowlist">
                    <span>White-listed recipients · 2</span>
                    <code>0x6AE1E89b5f58353Aba1CFd3aFB70855b7ee04E7b　⌫</code>
                    <code>0xBf48a70b6fDCA12f3Af2558e99496777AA002E38　⌫</code>
                  </div>
                </>
              ) : (
                <>
                  <VisualField
                    label="Per-transaction cap"
                    value="500"
                    helper="The maximum value of a single perpetual trade (in USD)."
                  />
                  <VisualField label="Portfolio leverage cap" value="3×" />
                  <VisualField label="Markets" value="BTC · ETH" />
                  <VisualField label="Allowed sides" value="Buy · Sell" />
                </>
              )}
            </div>
          </section>
        </div>
        <ActionBar back />
      </div>
    </ProductFrame>
  )
}

function ReviewRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="guardian-review-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export function ReviewSpecimen() {
  return (
    <ProductFrame title="Confirm your choices">
      <div className="guardian-onboarding">
        <MiniStepper active={2} />
        <div className="guardian-ui-divider" />
        <div className="guardian-onboarding__body">
          <PageHeading
            eyebrow="Final review"
            title="Confirm your choices"
            description="Take one last look at your agent and policy settings before you get started."
          />
          <section className="guardian-review-card">
            <header><h4>Agent Details</h4><span>Edit</span></header>
            <ReviewRow label="Name" value="Atlas_2026-06" />
            <div className="guardian-ui-wallets">
              <WalletRow index={1} address="0x6AE1E89b5f58353Aba1CFd3aFB70855b7ee04E7b" />
              <WalletRow index={2} address="0xBf48a70b6fDCA12f3Af2558e99496777AA002E38" />
            </div>
          </section>
          <section className="guardian-review-card">
            <header><h4>Policy Details</h4><span>Edit</span></header>
            <ReviewRow label="Template" value="Spot swapper　 Uniswap v3" />
            <ReviewRow label="Per-tx cap" value="$500" />
            <ReviewRow label="Max 24 hr outflow" value="$5,000" />
            <ReviewRow label="Chains allowed" value="Ethereum" />
            <ReviewRow label="Assets allowed" value="ETH · USDC" />
            <ReviewRow label="Custom recipients" value="2 addresses" />
          </section>
        </div>
        <ActionBar back label="Register agent" />
      </div>
    </ProductFrame>
  )
}

type Outcome = 'Approved' | 'Rejected' | 'Pending'

const activity = [
  { action: 'Swap 0.43 ETH for USD', outcome: 'Approved', detail: 'All checks passed', agent: 'Orion_Uni', time: '10 sec ago' },
  { action: 'Approve 1,200 USD Spend', outcome: 'Pending', detail: '4 of 6 checks passed', agent: 'Atlas_2026-06', time: '1 min ago' },
  { action: 'Send 2.352 ETH to 0x2ef…', outcome: 'Approved', detail: 'All checks passed', agent: 'Ares_HL_Agro2', time: '1 hour ago' },
  { action: 'Send 3,621.3350 USDC', outcome: 'Rejected', detail: 'Recipient not listed in allowlist', agent: 'Atlas_2026-06', time: '1 hour ago' },
] satisfies Array<{ action: string; outcome: Outcome; detail: string; agent: string; time: string }>

function OutcomeBadge({ outcome }: { outcome: Outcome }) {
  return (
    <span className={`guardian-outcome guardian-outcome--${outcome.toLowerCase()}`}>
      {outcome}
    </span>
  )
}

function StatCard({
  label,
  tone,
  value,
}: {
  label: string
  tone?: 'approved' | 'rejected'
  value: string
}) {
  return (
    <div className={`guardian-stat ${tone ? `guardian-stat--${tone}` : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      {label === 'Success rate' && (
        <i aria-hidden="true">{Math.round(Number.parseFloat(value))}</i>
      )}
    </div>
  )
}

function ActivityTable({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`guardian-table ${compact ? 'guardian-table--compact' : ''}`}>
      <div className="guardian-table__row guardian-table__head">
        <span>Action</span><span>Verdict</span><span>Detail</span><span>Agent</span><span>Time</span>
      </div>
      {activity.map((item) => (
        <div className="guardian-table__row" key={`${item.action}-${item.outcome}`}>
          <strong>{item.action}</strong>
          <OutcomeBadge outcome={item.outcome} />
          <span>{item.detail}</span>
          <span>{item.agent}</span>
          <time>{item.time}</time>
        </div>
      ))}
    </div>
  )
}

const agents = [
  { name: 'Agent_longName_2…', policy: 'Spot swapper · v1', approved: 5_990, rejected: 135, outcome: 'Approved' as const },
  { name: 'Ares_HL_Agro2', policy: 'Perp trader · v2', approved: 48, rejected: 2, outcome: 'Rejected' as const },
  { name: 'Atlas_2026-06', policy: 'Spot swapper · v3', approved: 6_290, rejected: 440, outcome: 'Pending' as const },
  { name: 'Orion_Uni', policy: 'Spot swapper · v2', approved: 322, rejected: 82, outcome: 'Approved' as const },
]

export function MonitoringSpecimen() {
  const approvedChecks = agents.reduce((total, agent) => total + agent.approved, 0)
  const rejectedChecks = agents.reduce((total, agent) => total + agent.rejected, 0)
  const totalChecks = approvedChecks + rejectedChecks
  const successRate = (approvedChecks / totalChecks) * 100

  return (
    <ProductFrame active="dashboard" showAgents title="Dashboard">
      <div className="guardian-dashboard">
        <PageHeading
          eyebrow="Agent activity"
          title="Dashboard"
          description="Monitor every action taken by your agents, in real time."
        />
        <div className="guardian-stats">
          <StatCard label="Total checks" value={totalChecks.toLocaleString('en-US')} />
          <StatCard label="Approved" value={approvedChecks.toLocaleString('en-US')} tone="approved" />
          <StatCard label="Rejected" value={rejectedChecks.toLocaleString('en-US')} tone="rejected" />
          <StatCard label="Success rate" value={`${successRate.toFixed(1)}%`} />
        </div>
        <section className="guardian-agents-section">
          <div className="guardian-ui-section-title">
            <h4>Agents</h4>
            <span>▦ Grid　☷ List　 <strong>＋ New agent</strong></span>
          </div>
          <div className="guardian-agent-grid">
            {agents.map((agent) => (
              <article key={agent.name}>
                <header><strong>{agent.name}</strong><span>{agent.policy}</span></header>
                <div>
                  <i>{Math.round((agent.approved / (agent.approved + agent.rejected)) * 100)}</i>
                  <span><small>Approved</small><strong>{agent.approved.toLocaleString('en-US')}</strong></span>
                  <span><small>Rejected</small><strong>{agent.rejected.toLocaleString('en-US')}</strong></span>
                </div>
                <footer>Last check: <OutcomeBadge outcome={agent.outcome} /></footer>
              </article>
            ))}
          </div>
        </section>
        <section className="guardian-activity-section">
          <div className="guardian-ui-section-title">
            <h4>Recent Activity</h4>
            <span>Agents⌄　Verdicts⌄　<strong>View all</strong></span>
          </div>
          <ActivityTable />
        </section>
      </div>
    </ProductFrame>
  )
}

type CheckState = 'passed' | 'failed' | 'waiting'

type VerificationRecord = (typeof activity)[number] & {
  checks: Array<{ label: string; state: CheckState }>
  policy: string
  wallet: string
}

const verificationRows: VerificationRecord[] = [
  {
    ...activity[0],
    policy: 'Spot swapper · v2',
    wallet: '0x91C2…7A30',
    checks: [
      { label: 'ETH is supported by this policy', state: 'passed' },
      { label: 'USD is supported by this policy', state: 'passed' },
      { label: 'Recipient address is included in recipient allowlist', state: 'passed' },
      { label: 'Max transaction spend check passed', state: 'passed' },
      { label: 'Chain allow list check passed', state: 'passed' },
      { label: 'Recipient address sanctions check passed', state: 'passed' },
    ],
  },
  {
    ...activity[1],
    policy: 'Spot swapper · v3',
    wallet: '0x6AE1…4E7b',
    checks: [
      { label: 'USDC is supported by this policy', state: 'passed' },
      { label: 'USD is supported by this policy', state: 'passed' },
      { label: 'Recipient address is included in recipient allowlist', state: 'passed' },
      { label: 'Chain allow list check passed', state: 'passed' },
      { label: 'Max transaction spend check', state: 'waiting' },
      { label: 'Recipient address sanctions check', state: 'waiting' },
    ],
  },
  {
    ...activity[3],
    policy: 'Spot swapper · v3',
    wallet: '0x6AE1…4E7b',
    checks: [
      { label: 'ETH is supported by this policy', state: 'passed' },
      { label: 'USDC is supported by this policy', state: 'passed' },
      { label: 'Recipient address NOT included in recipient allowlist', state: 'failed' },
      { label: 'Max transaction spend check', state: 'waiting' },
      { label: 'Chain allow list check', state: 'waiting' },
      { label: 'Recipient address sanctions check', state: 'waiting' },
    ],
  },
]

function CheckRow({
  children,
  state,
}: {
  children: ReactNode
  state: CheckState
}) {
  return (
    <div className={`guardian-check guardian-check--${state}`}>
      <i>{state === 'passed' ? '✓' : state === 'failed' ? '!' : '···'}</i>
      <span>{children}</span>
      {state === 'failed' && <strong>⌄</strong>}
    </div>
  )
}

export function VerdictSpecimen() {
  const [selected, setSelected] = useState(2)
  const [drawerOpen, setDrawerOpen] = useState(true)
  const selectedRow = verificationRows[selected]

  return (
    <ProductFrame active="verifications" showAgents title="Verifications History">
      <div className="guardian-verifications">
        <PageHeading
          eyebrow="History"
          title="Verifications History"
          description="A historical list of actions and verifications completed by your agents."
        />
        <div className={`guardian-verification-stage ${drawerOpen ? 'is-open' : ''}`}>
          <div className="guardian-verification-table">
            <div className="guardian-table__row guardian-table__head">
              <span>Action</span><span>Verdict</span><span>Detail</span><span>Agent</span><span>Time</span>
            </div>
            {verificationRows.map((item, index) => (
              <button
                aria-pressed={selected === index}
                className="guardian-table__row"
                key={`${item.action}-${item.outcome}`}
                onClick={() => {
                  setSelected(index)
                  setDrawerOpen(true)
                }}
                type="button"
              >
                <strong>{item.action}</strong>
                <OutcomeBadge outcome={item.outcome} />
                <span>{item.detail}</span>
                <span>{item.agent}</span>
                <time>{item.time}</time>
              </button>
            ))}
          </div>
          {drawerOpen && (
            <aside className="guardian-verdict-drawer" aria-live="polite">
              <header>
                <i aria-hidden="true">⌘</i>
                <span><small>Verdict detail</small><strong>{selectedRow.action}</strong></span>
                <button
                  aria-label="Close verdict detail"
                  className="guardian-drawer-close"
                  onClick={() => setDrawerOpen(false)}
                  type="button"
                >
                  ×
                </button>
              </header>
              <dl>
                <div><dt>Status</dt><dd><OutcomeBadge outcome={selectedRow.outcome} /></dd></div>
                <div><dt>Agent</dt><dd>{selectedRow.agent}</dd></div>
                <div><dt>Policy</dt><dd>{selectedRow.policy}　 <strong>Version history ›</strong></dd></div>
                <div><dt>Sending wallet</dt><dd><i className="guardian-ui-wallet__avatar guardian-ui-wallet__avatar--1" /> {selectedRow.wallet}</dd></div>
                <div><dt>Time</dt><dd>{selectedRow.time}</dd></div>
              </dl>
              <div className="guardian-verdict-checks">
                {selectedRow.checks.map((check) => (
                  <CheckRow key={check.label} state={check.state}>{check.label}</CheckRow>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </ProductFrame>
  )
}

export function PolicyHistorySpecimen() {
  return (
    <ProductFrame active="settings" showAgents title="Policy version history">
      <div className="guardian-dashboard">
        <PageHeading
          eyebrow="Policy details"
          title="Policy version history"
          description="Review the active policy and the versions it replaced."
        />
        <section className="guardian-review-card">
          <header><h4>Spot swapper · v3</h4><span className="guardian-chip">Active</span></header>
          <ReviewRow label="Per-tx cap" value="$500" />
          <ReviewRow label="Chains allowed" value="Ethereum" />
          <ReviewRow label="Assets allowed" value="ETH · USDC" />
        </section>
        <ol className="guardian-history">
          <li><span>v3</span><div><strong>Added USDC recipient controls</strong><small>Current · 23 Jul 2026</small></div><em>Active</em></li>
          <li><span>v2</span><div><strong>Reduced per-transaction cap</strong><small>Superseded · 20 Jul 2026</small></div></li>
          <li><span>v1</span><div><strong>Initial Spot swapper policy</strong><small>Superseded · 18 Jul 2026</small></div></li>
        </ol>
      </div>
    </ProductFrame>
  )
}
