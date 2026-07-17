import type { ISODate } from '../types'

export interface PrioritySignals {
  returnId: string
  asOfDate: ISODate
  dueDate: ISODate
  filingDeadline: ISODate
  blockedByClient: boolean
  highRiskAIWarning: boolean
  missingOwner: boolean
  reviewerWaiting: boolean
  clientResponseReceived: boolean
}

export type PriorityReasonCode =
  | 'overdue'
  | 'dueSoon'
  | 'blockedByClient'
  | 'highRiskAIWarning'
  | 'missingOwner'
  | 'reviewerWaiting'
  | 'clientResponseReceived'
  | 'approachingFilingDeadline'

export interface PriorityReason {
  code: PriorityReasonCode
  label: string
  points: number
}

export interface PriorityResult {
  score: number
  level: 'low' | 'normal' | 'high' | 'critical'
  reasons: PriorityReason[]
}

/**
 * TaxFlow workflow priority weights.
 *
 * - Overdue: +35
 * - Due within 7 days: +18
 * - High-risk AI warning: +22
 * - Client response received: +20 (work is actionable again)
 * - Missing owner: +16
 * - Filing deadline within 21 days: +15
 * - Blocked by client: +14
 * - Reviewer waiting: +12
 *
 * Dates are compared at UTC midnight. The explicit asOfDate makes the function
 * deterministic: identical inputs always return the same score and reasons.
 */
export function calculatePriority(signals: PrioritySignals): PriorityResult {
  const daysUntilDue = differenceInDays(signals.asOfDate, signals.dueDate)
  const daysUntilDeadline = differenceInDays(
    signals.asOfDate,
    signals.filingDeadline,
  )
  const reasons: PriorityReason[] = []

  if (daysUntilDue < 0) {
    reasons.push({ code: 'overdue', label: 'Work is overdue', points: 35 })
  } else if (daysUntilDue <= 7) {
    reasons.push({ code: 'dueSoon', label: 'Due within 7 days', points: 18 })
  }

  if (signals.highRiskAIWarning) {
    reasons.push({
      code: 'highRiskAIWarning',
      label: 'High-risk AI warning needs review',
      points: 22,
    })
  }

  if (signals.clientResponseReceived) {
    reasons.push({
      code: 'clientResponseReceived',
      label: 'Client response is ready for staff action',
      points: 20,
    })
  }

  if (signals.missingOwner) {
    reasons.push({ code: 'missingOwner', label: 'No owner assigned', points: 16 })
  }

  if (daysUntilDeadline >= 0 && daysUntilDeadline <= 21) {
    reasons.push({
      code: 'approachingFilingDeadline',
      label: 'Filing deadline is within 21 days',
      points: 15,
    })
  }

  if (signals.blockedByClient) {
    reasons.push({
      code: 'blockedByClient',
      label: 'Blocked by client action',
      points: 14,
    })
  }

  if (signals.reviewerWaiting) {
    reasons.push({
      code: 'reviewerWaiting',
      label: 'Reviewer is waiting for preparer action',
      points: 12,
    })
  }

  const score = Math.min(
    100,
    reasons.reduce((total, reason) => total + reason.points, 0),
  )

  return {
    score,
    level:
      score >= 70
        ? 'critical'
        : score >= 45
          ? 'high'
          : score >= 20
            ? 'normal'
            : 'low',
    reasons,
  }
}

function differenceInDays(from: ISODate, to: ISODate): number {
  const fromTime = Date.parse(`${from}T00:00:00Z`)
  const toTime = Date.parse(`${to}T00:00:00Z`)
  return Math.round((toTime - fromTime) / 86_400_000)
}
