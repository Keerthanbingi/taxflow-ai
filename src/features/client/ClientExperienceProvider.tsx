import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { jordanReturnTimeline } from '../../data'
import { ClientExperienceContext, type ClientExperienceState } from './client-context'

const STORAGE_KEY = 'taxflow.client-experience'
const initialState: ClientExperienceState = { interestClarification: 'outstanding', charityReceipt: 'outstanding', completedActions: [{ id: 'documents-shared', label: 'Shared initial tax documents', completedAt: 'Feb 11' }] }

function readState(): ClientExperienceState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) return initialState
    const value = JSON.parse(stored) as Partial<ClientExperienceState>
    return {
      interestClarification: value.interestClarification === 'complete' ? 'complete' : 'outstanding',
      charityReceipt: value.charityReceipt === 'complete' ? 'complete' : 'outstanding',
      completedActions: Array.isArray(value.completedActions) ? value.completedActions : initialState.completedActions,
    }
  } catch { return initialState }
}

export function ClientExperienceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ClientExperienceState>(readState)
  const onboardingComplete = state.interestClarification === 'complete' && state.charityReceipt === 'complete'

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* State remains available for this session. */ }
  }, [state])

  const clientTimeline = useMemo(() => jordanReturnTimeline.map((stage) => {
    if (!onboardingComplete) return stage
    if (stage.id === 'waitingForClientClarification') return { ...stage, state: 'complete' as const, blocked: false, blocker: undefined, resolution: undefined, clientCopy: { happened: 'You answered the bank-statement question and provided the requested receipt.', happening: 'This step is complete.', next: 'Maya is reviewing your response.' } }
    if (stage.id === 'reviewerApproval') return { ...stage, state: 'current' as const, clientCopy: { happened: 'Your requested information was received.', happening: 'Maya is reviewing your response before the final quality check.', next: 'We will contact you only if another question comes up.' } }
    return stage
  }), [onboardingComplete])

  function completeRequest(kind: 'interestClarification' | 'charityReceipt', label: string) {
    setState((current) => current[kind] === 'complete' ? current : { ...current, [kind]: 'complete', completedActions: [{ id: `${kind}-${Date.now()}`, label, completedAt: 'Just now' }, ...current.completedActions] })
  }

  function resetDemo() {
    setState(initialState)
  }

  return <ClientExperienceContext.Provider value={{ ...state, onboardingComplete, clientTimeline, completeRequest, resetDemo }}>{children}</ClientExperienceContext.Provider>
}
