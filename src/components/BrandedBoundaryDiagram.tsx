'use client'

import { useRef } from 'react'

function BoundaryMap({ expanded = false }: { expanded?: boolean }) {
  return (
    <div
      className="nava-boundary"
      data-expanded={expanded || undefined}
      role="img"
      aria-label="Five-step Guardian policy verdict flow split between the integrating builder and Nava Guardian"
    >
      <div className="nava-boundary__lane-head nava-boundary__lane-head--builder">
        <span className="nava-boundary__lane-mark" aria-hidden="true">Y</span>
        <span>
          <small>Ownership lane</small>
          <strong>Your integration</strong>
        </span>
      </div>
      <div className="nava-boundary__lane-head nava-boundary__lane-head--guardian">
        <span className="nava-boundary__lane-mark" aria-hidden="true">N</span>
        <span>
          <small>Verification lane</small>
          <strong>Nava Guardian</strong>
        </span>
      </div>

      <div className="nava-boundary__flow">
        <article className="nava-boundary__step nava-boundary__step--1">
          <span className="nava-boundary__step-number">01</span>
          <div>
            <small>Build</small>
            <strong>Construct the exact action</strong>
            <p>Keep signing and venue submission local.</p>
          </div>
        </article>

        <aside className="nava-boundary__boundary-note">
          <span aria-hidden="true">|</span>
          <p><strong>Trust boundary</strong>Nava never receives signing keys.</p>
        </aside>

        <article className="nava-boundary__step nava-boundary__step--2">
          <span className="nava-boundary__step-number">02</span>
          <div>
            <small>Request</small>
            <strong>Request a policy verdict</strong>
            <code>POST /transactions</code>
          </div>
          <span className="nava-boundary__handoff nava-boundary__handoff--right" aria-hidden="true"></span>
        </article>

        <article className="nava-boundary__step nava-boundary__step--3 nava-boundary__step--nava">
          <span className="nava-boundary__step-number">03</span>
          <div>
            <small>Evaluate</small>
            <strong>Resolve policy and run checks</strong>
            <p>Deterministic checks only.</p>
          </div>
        </article>

        <article className="nava-boundary__step nava-boundary__step--4 nava-boundary__step--nava">
          <span className="nava-boundary__step-number">04</span>
          <div>
            <small>Verdict</small>
            <strong>Return a versioned decision</strong>
            <code>pending / approved / rejected</code>
          </div>
          <span className="nava-boundary__handoff nava-boundary__handoff--left" aria-hidden="true"></span>
        </article>

        <article className="nava-boundary__step nava-boundary__step--5">
          <span className="nava-boundary__step-number">05</span>
          <div>
            <small>Handle</small>
            <strong>Act on the exact verdict</strong>
            <div className="nava-boundary__outcomes">
              <span className="nava-boundary__outcome nava-boundary__outcome--approved">
                <small>Approved</small>
                <b>Submit to venue</b>
              </span>
              <span className="nava-boundary__outcome nava-boundary__outcome--paused">
                <small>Everything else</small>
                <b>Pause action</b>
              </span>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

export function BrandedBoundaryDiagram({ kicker = 'Diagram' }: { kicker?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
    <div className="nava-diagram">
      <header className="nava-diagram__header">
        <div>
          <p className="nava-diagram__kicker">{kicker}</p>
          <h2>Policy verdict boundary</h2>
        </div>
        <button type="button" onClick={() => dialogRef.current?.showModal()}>
          Expand diagram <span aria-hidden="true">↗</span>
        </button>
      </header>

      <div className="nava-diagram__body">
        <p className="nava-diagram__summary">
          The same flow, reorganized around ownership, trust boundaries, and the decision that changes execution.
        </p>
        <BoundaryMap />
      </div>

      <footer className="nava-diagram__legend" aria-label="Diagram legend">
        <span><i className="nava-diagram__legend-mark nava-diagram__legend-mark--nava"></i>Nava-owned step</span>
        <span><i className="nava-diagram__legend-mark nava-diagram__legend-mark--approved"></i>Approved path</span>
        <span><i className="nava-diagram__legend-mark nava-diagram__legend-mark--paused"></i>Fail-closed path</span>
      </footer>

      <dialog
        ref={dialogRef}
        className="nava-diagram-dialog"
        aria-label="Expanded branded diagram"
      >
        <div className="nava-diagram-dialog__inner">
          <header>
            <div>
              <p className="nava-diagram__kicker">Expanded view</p>
              <h2>Policy verdict boundary</h2>
            </div>
            <button type="button" onClick={() => dialogRef.current?.close()}>
              Close expanded diagram <span aria-hidden="true">×</span>
            </button>
          </header>
          <BoundaryMap expanded />
        </div>
      </dialog>
    </div>
  )
}
