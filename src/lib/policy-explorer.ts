export type Venue = 'uniswap' | 'hyperliquid'
export type CheckStatus = 'passed' | 'failed'

export type PolicyExplorerInput = {
  venue: Venue
  networkAllowed: boolean
  assetAllowed: boolean
  sanctionsClear: boolean
  sideAllowed?: boolean
  contractAllowed?: boolean
  recipientAllowed?: boolean
  slippageProtected?: boolean
  safeRecipient?: boolean
  perTxCapOk?: boolean
  executionPriceBounded?: boolean
  leverageAllowed?: boolean
}

export type ExplorerCheck = {
  name: string
  status: CheckStatus
  description: string
}

/** Reserved for future preview checks that remain outside the published catalogue. */
export const policyChecksInReview = [] as const

function check(name: string, passed: boolean, description: string): ExplorerCheck {
  return { name, status: passed ? 'passed' : 'failed', description }
}

export function evaluatePolicy(input: PolicyExplorerInput) {
  const checks = [
    check('Venue', true, `${input.venue} has an active policy block.`),
    check('Network', input.networkAllowed, 'The proposed network is allowed.'),
    check('Asset', input.assetAllowed, 'The referenced assets are allowed.'),
    check('Trade side', input.sideAllowed ?? true, 'The proposed side is allowed when configured.'),
    check('Sanctions', input.sanctionsClear, 'Referenced addresses cleared sanctions checks.'),
  ]

  if (input.venue === 'uniswap') {
    checks.push(
      check('Contract and function', input.contractAllowed ?? false, 'The target and function are allowed.'),
      check('Recipient', input.recipientAllowed ?? false, 'The effective recipient is allowed.'),
      check('Slippage protection', input.slippageProtected ?? false, 'The swap has a bounded output or input.'),
      check('Sink recipient', input.safeRecipient ?? false, 'The recipient is not a known sink address.'),
      check(
        'Per-transaction USD cap',
        input.perTxCapOk ?? false,
        'The summed input notional is within perTxCapUsd.',
      ),
    )
  } else {
    checks.push(
      check('Execution price bound', input.executionPriceBounded ?? false, 'The order has a finite positive limit price.'),
      check(
        'Leverage',
        input.leverageAllowed ?? false,
        'The updateLeverage value is within maxPortfolioLeverage.',
      ),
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
