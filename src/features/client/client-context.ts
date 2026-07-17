import { createContext, useContext } from 'react'
import type { ReturnTimelineStage } from '../../types'

export type ClientRequestState = 'outstanding' | 'complete'

export interface ClientExperienceState {
  interestClarification: ClientRequestState
  charityReceipt: ClientRequestState
  completedActions: Array<{ id: string; label: string; completedAt: string }>
}

export interface ClientExperienceValue extends ClientExperienceState {
  onboardingComplete: boolean
  clientTimeline: ReturnTimelineStage[]
  completeRequest: (kind: 'interestClarification' | 'charityReceipt', label: string) => void
  resetDemo: () => void
}

export const ClientExperienceContext = createContext<ClientExperienceValue | null>(null)

export function useClientExperience() {
  const value = useContext(ClientExperienceContext)
  if (!value) throw new Error('useClientExperience must be used within ClientExperienceProvider.')
  return value
}
