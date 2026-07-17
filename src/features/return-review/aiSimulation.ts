import type { FieldAffordance } from '../../types'

export type AIWorkflowAction = 'accepted' | 'corrected' | 'dismissed' | 'reopened' | 'undone'

export interface SessionAuditRecord {
  id: string
  insightId: string
  fieldId: string
  action: AIWorkflowAction
  detail: string
  reason?: string
  occurredAt: string
  actorName: string
  canReopen?: boolean
}

export interface AIChangeRequest {
  action: 'accept' | 'correct' | 'dismiss'
  insightId: string
  fieldId: string
  replacementValue?: number
  reason?: string
}

export interface AIUndoSnapshot {
  fieldId: string
  value: string | number | null
  affordance: FieldAffordance
  insightId: string
  insightStatus: 'pending' | 'accepted' | 'edited' | 'rejected'
  actionLabel: string
}

export async function runSimulatedAIAction<T>(result: T, shouldFail = false): Promise<T> {
  await new Promise((resolve) => window.setTimeout(resolve, 550))
  if (shouldFail) {
    throw new Error('Simulated workflow error')
  }
  return result
}
