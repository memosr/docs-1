import type { ReactNode } from 'react'

const chapters = [
  { id: 'start', number: null, label: 'Start here', href: '/operators' },
  { id: 'register', number: '1', label: 'Register and connect', href: '/operators/register-and-connect' },
  { id: 'configure', number: '2', label: 'Configure and review', href: '/operators/configure-and-review' },
  { id: 'monitor', number: '3', label: 'Monitor activity', href: '/operators/monitor-activity' },
  { id: 'investigate', number: '4', label: 'Investigate verdicts', href: '/operators/investigate-verdicts' },
  { id: 'change', number: '5', label: 'Change a policy', href: '/operators/change-policy' },
  { id: 'troubleshoot', number: '6', label: 'Troubleshooting', href: '/operators/troubleshooting' },
] as const

export type OperatorGuideStep = (typeof chapters)[number]['id']

export function OperatorGuide({
  children,
  currentStep,
}: {
  children: ReactNode
  currentStep: OperatorGuideStep
}) {
  const currentIndex = chapters.findIndex((chapter) => chapter.id === currentStep)
  const previous = chapters[currentIndex - 1]
  const next = chapters[currentIndex + 1]

  return (
    <div className="operator-guide">
      <nav className="operator-guide__rail" aria-label="Agent Operator Guide">
        <p className="operator-guide__rail-title">Agent Operator Guide</p>
        <ol>
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <a
                href={chapter.href}
                aria-current={chapter.id === currentStep ? 'page' : undefined}
              >
                <span className="operator-guide__step-marker" aria-hidden="true">
                  {chapter.number ?? '•'}
                </span>
                <span>{chapter.label}</span>
              </a>
            </li>
          ))}
        </ol>
        <details className="operator-guide__mobile-nav">
          <summary>
            {currentStep === 'start'
              ? 'Guide contents'
              : `Step ${chapters[currentIndex].number} of 6 · ${chapters[currentIndex].label}`}
          </summary>
          <ol>
            {chapters.map((chapter) => (
              <li key={chapter.id}>
                <a
                  href={chapter.href}
                  aria-current={chapter.id === currentStep ? 'page' : undefined}
                >
                  <span className="operator-guide__step-marker" aria-hidden="true">
                    {chapter.number ?? '•'}
                  </span>
                  <span>{chapter.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </details>
      </nav>

      <div className="operator-guide__content">
        {currentStep !== 'start' && (
          <p className="operator-guide__progress">
            Step {chapters[currentIndex].number} of 6
          </p>
        )}
        {children}
        <nav className="operator-guide__pager" aria-label="Guide pagination">
          {previous ? (
            <a href={previous.href} rel="prev">
              <span>Previous</span>
              <strong>{previous.label}</strong>
            </a>
          ) : <span />}
          {next ? (
            <a href={next.href} rel="next">
              <span>Next</span>
              <strong>{next.label}</strong>
            </a>
          ) : <span />}
        </nav>
      </div>
    </div>
  )
}
