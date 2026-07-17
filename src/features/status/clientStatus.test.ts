import { describe, expect, it } from 'vitest'
import { jordanReturnTimeline } from '../../data'
import { completeClientRequestState } from '../client/clientExperienceModel'
import { getReturnNextAction } from './statusModel'

describe('status transitions', () => {
  it('calculates the blocked stage and its next action', () => {
    const nextAction = getReturnNextAction(jordanReturnTimeline)
    expect(nextAction).toMatchObject({ stageId: 'waitingForClientClarification', ownerId: 'user-jordan', blocked: true })
    expect(nextAction?.next).toContain('Jordan answers')
  })

  it('updates a document request to complete and records the completed action', () => {
    const state = completeClientRequestState(
      { interestClarification: 'outstanding', charityReceipt: 'outstanding', completedActions: [] },
      'charityReceipt',
      'Shared the charitable contribution receipt',
      { id: 'completed-receipt', completedAt: 'Just now' },
    )
    expect(state.charityReceipt).toBe('complete')
    expect(state.completedActions[0]).toEqual({ id: 'completed-receipt', label: 'Shared the charitable contribution receipt', completedAt: 'Just now' })
  })
})
