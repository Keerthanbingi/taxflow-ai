import { useMemo, useState, type ReactNode } from 'react'
import {
  jordanAIInsights,
  jordanDocumentRequests,
  jordanIssues,
  jordanMessages,
  jordanReturnFields,
  jordanReturnTimeline,
  users,
} from '../../data'
import type { AIInsight, Message, ReturnField, TaxIssue } from '../../types'
import { useClientExperience } from '../client/client-context'
import {
  restoreAIField,
  transitionAIField,
  type AIChangeRequest,
  type AIUndoSnapshot,
  type SessionAuditRecord,
} from '../return-review/aiSimulation'
import { WorkflowContext } from './workflow-context'

function getInitialIssue(): TaxIssue {
  const issue = jordanIssues.find((item) => item.id === 'issue-interest-conflict')
  if (!issue) throw new Error('The Jordan interest issue fixture is required.')
  return { ...issue }
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

function displayFieldValue(field: ReturnField) {
  return field.format === 'currency' && typeof field.value === 'number'
    ? currency.format(field.value / 100)
    : String(field.value ?? 'Not entered')
}

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const clientExperience = useClientExperience()
  const [fields, setFields] = useState<ReturnField[]>(() => jordanReturnFields.map((field) => ({ ...field })))
  const [insightStatuses, setInsightStatuses] = useState<Record<string, AIInsight['status']>>(
    () => Object.fromEntries(jordanAIInsights.map((insight) => [insight.id, insight.status])),
  )
  const [sessionAudits, setSessionAudits] = useState<SessionAuditRecord[]>([])
  const [lastUndo, setLastUndo] = useState<AIUndoSnapshot | null>(null)
  const [issue, setIssue] = useState<TaxIssue>(getInitialIssue)
  const [messages, setMessages] = useState<Message[]>(() => jordanMessages.map((message) => ({ ...message })))
  const [requests, setRequests] = useState(() => jordanDocumentRequests.map((request) => ({ ...request })))

  const clientResponded = clientExperience.interestClarification === 'complete'
  const returnTimeline = useMemo(() => jordanReturnTimeline.map((stage) => {
    if (!clientResponded && issue.status !== 'resolved') return stage
    if (stage.id === 'waitingForClientClarification') {
      return {
        ...stage,
        state: 'complete' as const,
        blocked: false,
        blocker: undefined,
        resolution: undefined,
        happened: 'Jordan answered the bank-statement question.',
        happening: 'Maya has the response and source context.',
        next: 'Maya verifies taxable interest before reviewer approval.',
        nextActionOwnerId: users.maya.id,
        clientCopy: {
          happened: 'You answered the bank-statement question.',
          happening: 'Maya is reviewing your response.',
          next: 'We will contact you only if another question comes up.',
        },
      }
    }
    if (stage.id === 'reviewerApproval') {
      return {
        ...stage,
        state: 'current' as const,
        happened: 'The client clarification was received.',
        happening: 'Maya is verifying the supported interest amount.',
        next: 'Alex completes the final quality review.',
        nextActionOwnerId: users.maya.id,
        clientCopy: {
          happened: 'We received your clarification.',
          happening: 'Maya is reviewing your response before the final quality check.',
          next: 'A second tax professional checks the return after Maya finishes.',
        },
      }
    }
    return stage
  }), [clientResponded, issue.status])

  function addSessionAudit(record: Omit<SessionAuditRecord, 'id' | 'occurredAt' | 'actorName'>) {
    setSessionAudits((current) => [{
      ...record,
      id: `session-audit-${current.length + 1}`,
      occurredAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actorName: users.maya.name,
    }, ...current])
  }

  function applyAIChange(request: AIChangeRequest) {
    const currentField = fields.find((field) => field.id === request.fieldId)
    if (!currentField) return
    const transition = transitionAIField(currentField, insightStatuses[request.insightId] ?? 'pending', request)
    setLastUndo(transition.undo)
    setFields((current) => current.map((field) => field.id === request.fieldId ? { ...field, ...transition.field } : field))
    setInsightStatuses((current) => ({ ...current, [request.insightId]: transition.insightStatus }))

    if (request.action === 'accept') {
      addSessionAudit({ action: 'accepted', insightId: request.insightId, fieldId: request.fieldId, detail: `Accepted ${displayFieldValue(currentField)} and marked ${currentField.label} verified.` })
    } else if (request.action === 'correct' && request.replacementValue !== undefined) {
      addSessionAudit({ action: 'corrected', insightId: request.insightId, fieldId: request.fieldId, detail: `Changed ${currentField.label} from ${displayFieldValue(currentField)} to ${currency.format(request.replacementValue / 100)}; reviewer approval required.`, reason: request.reason })
    } else {
      addSessionAudit({ action: 'dismissed', insightId: request.insightId, fieldId: request.fieldId, detail: `Dismissed the recommendation for ${currentField.label}; no tax value changed.`, reason: request.reason, canReopen: true })
    }
  }

  function undoLastAIChange() {
    if (!lastUndo) return
    setFields((current) => current.map((field) => restoreAIField(field, lastUndo)))
    setInsightStatuses((current) => ({ ...current, [lastUndo.insightId]: lastUndo.insightStatus }))
    addSessionAudit({ action: 'undone', insightId: lastUndo.insightId, fieldId: lastUndo.fieldId, detail: `Undid the most recent ${lastUndo.actionLabel} action and restored the previous field state.` })
    setLastUndo(null)
  }

  function reopenInsight(insightId: string) {
    const insight = jordanAIInsights.find((item) => item.id === insightId)
    if (!insight) return
    setInsightStatuses((current) => ({ ...current, [insightId]: 'pending' }))
    addSessionAudit({ action: 'reopened', insightId, fieldId: insight.subjectId, detail: 'Reopened the dismissed recommendation for human review.' })
  }

  function upsertInterestRequest(title: string, requestedById: string) {
    setRequests((current) => current.map((request) => request.id === 'request-interest-clarification'
      ? { ...request, title, requestedById, status: 'sent' }
      : request))
  }

  return <WorkflowContext.Provider value={{
    fields,
    insightStatuses,
    sessionAudits,
    lastUndo,
    issue,
    messages,
    requests,
    returnTimeline,
    applyAIChange,
    undoLastAIChange,
    reopenInsight,
    addMessage: (message) => setMessages((current) => [...current, message]),
    upsertInterestRequest,
    updateIssue: (update) => setIssue((current) => update(current)),
  }}>{children}</WorkflowContext.Provider>
}
