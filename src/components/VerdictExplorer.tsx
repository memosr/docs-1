'use client'

import { useEffect, useMemo, useState } from 'react'
import { explainVerdict, type VerdictScenario } from '../lib/verdict-explorer'

export function VerdictExplorer() {
  const [ready, setReady] = useState(false)
  const [scenario, setScenario] = useState<VerdictScenario>('pending')
  const result = useMemo(() => explainVerdict(scenario), [scenario])

  useEffect(() => setReady(true), [])

  return (
    <section className="nava-lab nava-lab--compact" aria-labelledby="verdict-explorer-title" data-ready={ready}>
      <div className="nava-lab__header">
        <div>
          <p className="nava-lab__eyebrow">Decision rehearsal</p>
          <h3 id="verdict-explorer-title">Explore verdict handling</h3>
        </div>
        <span className="nava-lab__preview">Illustrative</span>
      </div>
      <div className="nava-lab__grid">
        <label className="nava-field nava-field--self-start">
          <span>Verdict scenario</span>
          <select value={scenario} onChange={(event) => setScenario(event.target.value as VerdictScenario)}>
            <option value="missing">Missing verdict</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="unavailable">Unavailable or malformed</option>
          </select>
        </label>
        <div className="nava-lab__result" aria-live="polite">
          <p className={`nava-verdict nava-verdict--${result.mayExecute ? 'approved' : 'rejected'}`}>
            {result.mayExecute ? 'Execution may continue' : 'Execution stays blocked'}
          </p>
          <p><strong>{result.label}.</strong> {result.nextStep}</p>
        </div>
      </div>
    </section>
  )
}
