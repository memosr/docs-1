export type GatewayFlowInput = {
  path: 'resource-server' | 'existing-facilitator'
  baseVerification: 'valid' | 'invalid'
  guardianOutcome: 'pending' | 'approved' | 'rejected' | 'unavailable'
  feeQuoted: boolean
  feeSettled: boolean
}

export function simulateGatewayFlow(input: GatewayFlowInput) {
  const steps = ['Verify the signed x402 payment']
  const settlements: Array<'verification-fee' | 'merchant-payment'> = []

  if (input.baseVerification === 'invalid') {
    return {
      illustrative: true as const,
      result: 'base-verification-failed' as const,
      steps: [...steps, 'Stop before Nava Guardian'],
      settlements,
    }
  }

  steps.push('Request a Nava Guardian verdict')

  if (input.path === 'existing-facilitator') {
    return {
      illustrative: true as const,
      result: input.guardianOutcome === 'approved'
        ? ('continue-to-existing-settlement' as const)
        : ('fail-closed' as const),
      steps: [
        ...steps,
        input.guardianOutcome === 'approved'
          ? 'Return valid to the existing settlement flow'
          : 'Return invalid and keep settlement blocked',
      ],
      settlements,
    }
  }

  const terminal = input.guardianOutcome === 'approved' || input.guardianOutcome === 'rejected'
  if (terminal && input.feeQuoted && input.feeSettled) {
    settlements.push('verification-fee')
    steps.push('Settle the quoted verification fee')
  }

  if (input.guardianOutcome === 'approved' && (!input.feeQuoted || input.feeSettled)) {
    settlements.push('merchant-payment')
    steps.push('Consume the approval and settle the merchant payment once')
    return {
      illustrative: true as const,
      result: 'resource-served' as const,
      steps,
      settlements,
    }
  }

  steps.push('Block merchant settlement and fail closed')
  return {
    illustrative: true as const,
    result: input.guardianOutcome === 'rejected' ? ('payment-rejected' as const) : ('fail-closed' as const),
    steps,
    settlements,
  }
}
