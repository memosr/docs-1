export type Venue = 'uniswap' | 'hyperliquid'
export type CheckStatus = 'passed' | 'failed'

export type PolicyExplorerInput = {
  venue: Venue
  networkAllowed: boolean
  assetAllowed: boolean
  sanctionsClear: boolean
  contractAllowed?: boolean
  recipientAllowed?: boolean
  slippageProtected?: boolean
  safeRecipient?: boolean
  executionPriceBounded?: boolean
  leverageAllowed?: boolean
}

export type ExplorerCheck = {
  name: string
  status: CheckStatus
  description: string
}

export const policyChecksInReview = [
  { name: 'Per-transaction USD cap', availability: 'in-review' },
] as const

function check(name: string, passed: boolean, description: string): ExplorerCheck {
  return { name, status: passed ? 'passed' : 'failed', description }
}

export function evaluatePolicy(input: PolicyExplorerInput) {
  const checks = [
    check('Venue', true, `${input.venue} has an active policy block.`),
    check('Network', input.networkAllowed, 'The proposed network is allowed.'),
    check('Asset', input.assetAllowed, 'The referenced assets are allowed.'),
    check('Sanctions', input.sanctionsClear, 'Referenced addresses cleared sanctions checks.'),
  ]

  if (input.venue === 'uniswap') {
    checks.push(
      check('Contract and function', input.contractAllowed ?? false, 'The target and function are allowed.'),
      check('Recipient', input.recipientAllowed ?? false, 'The effective recipient is allowed.'),
      check('Slippage protection', input.slippageProtected ?? false, 'The swap has a bounded output or input.'),
      check('Sink recipient', input.safeRecipient ?? false, 'The recipient is not a known sink address.'),
    )
  } else {
    checks.push(
      check('Execution price bound', input.executionPriceBounded ?? false, 'The order has a finite positive limit price.'),
      check('Leverage', input.leverageAllowed ?? false, 'The leverage update is within policy.'),
    )
  }

  const failed = checks.find((item) => item.status === 'failed')
  return {
    illustrative: true as const,
    outcome: failed ? ('rejected' as const) : ('approved' as const),
    reason: failed ? `${failed.name} did not pass.` : 'Every applicable preview check passed.',
    checks,
  }
}
