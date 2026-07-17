import type { ClientExperienceState } from './client-context'

export function completeClientRequestState(
  state: ClientExperienceState,
  kind: 'interestClarification' | 'charityReceipt',
  label: string,
  metadata: { id: string; completedAt: string },
): ClientExperienceState {
  if (state[kind] === 'complete') return state
  return {
    ...state,
    [kind]: 'complete',
    completedActions: [{ id: metadata.id, label, completedAt: metadata.completedAt }, ...state.completedActions],
  }
}
