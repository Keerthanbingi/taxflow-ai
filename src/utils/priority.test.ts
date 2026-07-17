import { describe, expect, it } from 'vitest'
import { calculatePriority } from './priority'

describe('calculatePriority', () => {
  it('scores deterministic workflow signals and caps the result at 100', () => {
    const result = calculatePriority({
      returnId: 'return-test',
      asOfDate: '2026-03-10',
      dueDate: '2026-03-09',
      filingDeadline: '2026-03-20',
      blockedByClient: true,
      highRiskAIWarning: true,
      missingOwner: true,
      reviewerWaiting: true,
      clientResponseReceived: true,
    })

    expect(result.score).toBe(100)
    expect(result.level).toBe('critical')
    expect(result.reasons.map((reason) => reason.code)).toEqual([
      'overdue',
      'highRiskAIWarning',
      'clientResponseReceived',
      'missingOwner',
      'approachingFilingDeadline',
      'blockedByClient',
      'reviewerWaiting',
    ])
  })
})
