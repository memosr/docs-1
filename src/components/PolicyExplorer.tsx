'use client'

import { useEffect, useMemo, useState } from 'react'
import { evaluatePolicy, type PolicyExplorerInput, type Venue } from '../lib/policy-explorer'

const sharedControls = [
  ['networkAllowed', 'Network is allowed'],
  ['assetAllowed', 'Asset is allowed'],
  ['sideAllowed', 'Trade side is allowed'],
  ['sanctionsClear', 'Sanctions checks clear'],
] as const

const venueControls = {
  uniswap: [
    ['contractAllowed', 'Contract and function are allowed'],
    ['recipientAllowed', 'Recipient is allowed'],
    ['slippageProtected', 'Slippage is bounded'],
    ['safeRecipient', 'Recipient is not a sink address'],
    ['perTxCapOk', 'Per-transaction USD cap is within policy'],
  ],
  hyperliquid: [
    ['executionPriceBounded', 'Execution price is bounded'],
    ['leverageAllowed', 'updateLeverage is within maxPortfolioLeverage'],
  ],
} as const

const initialState: PolicyExplorerInput = {
  venue: 'uniswap',
  networkAllowed: true,
  assetAllowed: true,
  sideAllowed: true,
  sanctionsClear: true,
  contractAllowed: true,
  recipientAllowed: true,
  slippageProtected: true,
  safeRecipient: true,
  perTxCapOk: true,
  executionPriceBounded: true,
  leverageAllowed: true,
}

export function PolicyExplorer() {
  const [ready, setReady] = useState(false)
  const [input, setInput] = useState<PolicyExplorerInput>(initialState)
  const result = useMemo(() => evaluatePolicy(input), [input])
  const controls = [...sharedControls, ...venueControls[input.venue]]

  useEffect(() => setReady(true), [])

  function setVenue(venue: Venue) {
    setInput((current) => ({ ...current, venue }))
  }

  function setFlag(key: keyof PolicyExplorerInput, value: boolean) {
    setInput((current) => ({ ...current, [key]: value }))
  }

  return (
    <section className="nava-lab" aria-labelledby="policy-explorer-title" data-ready={ready}>
      <div className="nava-lab__header">
        <div>
          <p className="nava-lab__eyebrow">Illustrative explorer</p>
          <h3 id="policy-explorer-title">Explore policy checks</h3>
        </div>
        <span className="nava-lab__preview">No API calls</span>
      </div>
      <p className="nava-lab__intro">
        Change a proposed action to see which documented preview checks apply. This is a teaching model, not a policy verdict.
      </p>

      <div className="nava-lab__grid">
        <form className="nava-lab__controls" onSubmit={(event) => event.preventDefault()}>
          <label className="nava-field">
            <span>Venue</span>
            <select value={input.venue} onChange={(event) => setVenue(event.target.value as Venue)}>
              <option value="uniswap">Uniswap</option>
              <option value="hyperliquid">Hyperliquid</option>
            </select>
          </label>

          <fieldset>
            <legend>Proposed action</legend>
            {controls.map(([key, label]) => (
              <label className="nava-check" key={key}>
                <input
                  type="checkbox"
                  checked={Boolean(input[key])}
                  onChange={(event) => setFlag(key, event.target.checked)}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        </form>

        <div className="nava-lab__result" aria-live="polite">
          <p className={`nava-verdict nava-verdict--${result.outcome}`}>
            Illustrative {result.outcome} verdict
          </p>
          <p>{result.reason}</p>
          <ul className="nava-check-results">
            {result.checks.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <span className={`nava-status nava-status--${item.status}`}>{item.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
