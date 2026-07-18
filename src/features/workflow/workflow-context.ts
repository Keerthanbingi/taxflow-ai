import { createContext, useContext } from 'react'
import type { AIInsight, DocumentRequest, Message, ReturnField, ReturnTimelineStage, TaxIssue } from '../../types'
import type { AIChangeRequest, AIUndoSnapshot, SessionAuditRecord } from '../return-review/aiSimulation'

export interface WorkflowValue {
  fields: ReturnField[]
  insightStatuses: Record<string, AIInsight['status']>
  sessionAudits: SessionAuditRecord[]
  lastUndo: AIUndoSnapshot | null
  issue: TaxIssue
  messages: Message[]
  requests: DocumentRequest[]
  returnTimeline: ReturnTimelineStage[]
  applyAIChange: (request: AIChangeRequest) => void
  undoLastAIChange: () => void
  reopenInsight: (insightId: string) => void
  addMessage: (message: Message) => void
  upsertInterestRequest: (title: string, requestedById: string) => void
  updateIssue: (update: (issue: TaxIssue) => TaxIssue) => void
}

export const WorkflowContext = createContext<WorkflowValue | null>(null)

export function useWorkflow() {
  const value = useContext(WorkflowContext)
  if (!value) throw new Error('useWorkflow must be used within WorkflowProvider.')
  return value
}
