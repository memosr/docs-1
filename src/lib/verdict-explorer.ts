export type VerdictScenario = 'missing' | 'pending' | 'approved' | 'rejected' | 'unavailable'

const verdicts = {
  missing: {
    label: 'No verdict yet',
    mayExecute: false,
    nextStep: 'Keep the exact action paused within the bounded polling window.',
  },
  pending: {
    label: 'Pending',
    mayExecute: false,
    nextStep: 'Back off, poll again, and keep the action paused.',
  },
  approved: {
    label: 'Approved',
    mayExecute: true,
    nextStep: 'Continue the builder-owned execution flow for this exact action.',
  },
  rejected: {
    label: 'Rejected',
    mayExecute: false,
    nextStep: 'Stop polling, do not submit, and surface the returned reason.',
  },
  unavailable: {
    label: 'Unavailable or malformed',
    mayExecute: false,
    nextStep: 'Fail closed and reconcile before submitting a new request.',
  },
} as const

export function explainVerdict(scenario: VerdictScenario) {
  return { illustrative: true as const, scenario, ...verdicts[scenario] }
}
