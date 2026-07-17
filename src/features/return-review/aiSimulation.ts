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

export function transitionAIField(
  field: { id: string; value: string | number | null; affordance: FieldAffordance },
  insightStatus: AIUndoSnapshot['insightStatus'],
  request: AIChangeRequest,
) {
  const undo: AIUndoSnapshot = {
    fieldId: field.id,
    value: field.value,
    affordance: field.affordance,
    insightId: request.insightId,
    insightStatus,
    actionLabel: request.action,
  }

  if (request.action === 'accept') {
    return { field: { ...field, affordance: 'verified' as const }, insightStatus: 'accepted' as const, undo }
  }
  if (request.action === 'correct' && request.replacementValue !== undefined) {
    return { field: { ...field, value: request.replacementValue, affordance: 'approvalRequired' as const }, insightStatus: 'edited' as const, undo }
  }
  return { field, insightStatus: 'rejected' as const, undo }
}

export function restoreAIField<T extends { id: string; value: string | number | null; affordance: FieldAffordance }>(field: T, snapshot: AIUndoSnapshot): T {
  return field.id === snapshot.fieldId ? { ...field, value: snapshot.value, affordance: snapshot.affordance } : field
}

export async function runSimulatedAIAction<T>(result: T, shouldFail = false): Promise<T> {
  await new Promise((resolve) => window.setTimeout(resolve, 550))
  if (shouldFail) {
    throw new Error('Simulated workflow error')
  }
  return result
}
