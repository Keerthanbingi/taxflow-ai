import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { users } from '../../data'
import { ClientExperienceProvider } from '../client/ClientExperienceProvider'
import { useClientExperience } from '../client/client-context'
import { useWorkflow } from './workflow-context'
import { WorkflowProvider } from './WorkflowProvider'

function WorkflowHarness() {
  const [visible, setVisible] = useState(true)
  const workflow = useWorkflow()
  const client = useClientExperience()

  return <div>
    <button onClick={() => {
      workflow.applyAIChange({ action: 'accept', insightId: 'insight-interest-conflict', fieldId: 'field-interest' })
      workflow.addMessage({ id: 'session-client-message', returnId: 'return-jordan-2025', authorId: users.maya.id, recipientIds: [users.jordan.id], body: 'Shared across routes', visibility: 'clientVisible', createdAt: '2026-03-10T12:00:00Z', linkedEntityIds: ['issue-interest-conflict'] })
      workflow.upsertInterestRequest('Updated shared request', users.maya.id)
      client.completeRequest('interestClarification', 'Answered the bank-statement question')
    }}>Apply workflow</button>
    <button onClick={() => setVisible((current) => !current)}>Toggle route</button>
    {visible && <dl>
      <dt>AI</dt><dd>{workflow.insightStatuses['insight-interest-conflict']}</dd>
      <dt>Message</dt><dd>{workflow.messages.some((message) => message.body === 'Shared across routes') ? 'present' : 'missing'}</dd>
      <dt>Request</dt><dd>{workflow.requests.find((request) => request.id === 'request-interest-clarification')?.title}</dd>
      <dt>Status</dt><dd>{workflow.returnTimeline.find((stage) => stage.id === 'waitingForClientClarification')?.state}</dd>
    </dl>}
  </div>
}

describe('shared demo workflow', () => {
  it('preserves connected AI, collaboration, request, and status state when route content remounts', () => {
    window.localStorage.clear()
    render(<ClientExperienceProvider><WorkflowProvider><WorkflowHarness /></WorkflowProvider></ClientExperienceProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Apply workflow' }))
    fireEvent.click(screen.getByRole('button', { name: 'Toggle route' }))
    fireEvent.click(screen.getByRole('button', { name: 'Toggle route' }))

    expect(screen.getByText('accepted')).toBeInTheDocument()
    expect(screen.getByText('present')).toBeInTheDocument()
    expect(screen.getByText('Updated shared request')).toBeInTheDocument()
    expect(screen.getByText('complete')).toBeInTheDocument()
  })
})
