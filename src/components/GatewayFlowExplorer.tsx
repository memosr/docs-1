'use client'

import { useEffect, useMemo, useState } from 'react'
import { simulateGatewayFlow, type GatewayFlowInput } from '../lib/gateway-flow-explorer'

const resultLabels = {
  'resource-served': 'Resource served',
  'continue-to-existing-settlement': 'Continue to existing settlement',
  'base-verification-failed': 'Base verification failed',
  'payment-rejected': 'Payment rejected',
  'fail-closed': 'Settlement blocked',
} as const

export function GatewayFlowExplorer() {
  const [ready, setReady] = useState(false)
  const [input, setInput] = useState<GatewayFlowInput>({
    path: 'resource-server',
    baseVerification: 'valid',
    guardianOutcome: 'approved',
    feeQuoted: true,
    feeSettled: true,
  })
  const result = useMemo(() => simulateGatewayFlow(input), [input])

  useEffect(() => setReady(true), [])

  function setValue<Key extends keyof GatewayFlowInput>(key: Key, value: GatewayFlowInput[Key]) {
    setInput((current) => ({ ...current, [key]: value }))
  }

  return (
    <section className="nava-lab" aria-labelledby="gateway-explorer-title" data-ready={ready}>
      <div className="nava-lab__header">
        <div>
          <p className="nava-lab__eyebrow">Illustrative explorer</p>
          <h3 id="gateway-explorer-title">Explore the payment flow</h3>
        </div>
        <span className="nava-lab__preview">No funds move</span>
      </div>
      <p className="nava-lab__intro">Compare the two developer paths and see where settlement can continue.</p>

      <div className="nava-lab__grid">
        <form className="nava-lab__controls" onSubmit={(event) => event.preventDefault()}>
          <label className="nava-field">
            <span>Integration path</span>
            <select value={input.path} onChange={(event) => setValue('path', event.target.value as GatewayFlowInput['path'])}>
              <option value="resource-server">Resource server + Nava facilitator</option>
              <option value="existing-facilitator">Existing facilitator wrapper</option>
            </select>
          </label>
          <label className="nava-field">
            <span>Base verification</span>
            <select value={input.baseVerification} onChange={(event) => setValue('baseVerification', event.target.value as GatewayFlowInput['baseVerification'])}>
              <option value="valid">Valid</option>
              <option value="invalid">Invalid</option>
            </select>
          </label>
          <label className="nava-field">
            <span>Nava Guardian outcome</span>
            <select value={input.guardianOutcome} onChange={(event) => setValue('guardianOutcome', event.target.value as GatewayFlowInput['guardianOutcome'])}>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </label>
          {input.path === 'resource-server' && (
            <fieldset>
              <legend>Verification fee</legend>
              <label className="nava-check">
                <input type="checkbox" checked={input.feeQuoted} onChange={(event) => setValue('feeQuoted', event.target.checked)} />
                <span>Fee quoted</span>
              </label>
              <label className="nava-check">
                <input type="checkbox" checked={input.feeSettled} disabled={!input.feeQuoted} onChange={(event) => setValue('feeSettled', event.target.checked)} />
                <span>Fee settlement succeeds</span>
              </label>
            </fieldset>
          )}
        </form>

        <div className="nava-lab__result" aria-live="polite">
          <p className={`nava-verdict nava-verdict--${result.result === 'resource-served' || result.result === 'continue-to-existing-settlement' ? 'approved' : 'rejected'}`}>
            {resultLabels[result.result]}
          </p>
          <ol className="nava-flow-steps">
            {result.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          {input.path === 'existing-facilitator' ? (
            <p className="nava-lab__note">No settlement is performed by this wrapper.</p>
          ) : (
            <div className="nava-settlements" aria-label="Settlement summary">
              <span className={result.settlements.includes('verification-fee') ? 'is-active' : ''}>Verification fee</span>
              <span className={result.settlements.includes('merchant-payment') ? 'is-active' : ''}>Merchant payment</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
