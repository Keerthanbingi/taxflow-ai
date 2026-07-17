export type EntityId = string
export type ISODate = string
export type ISODateTime = string
export type CurrencyCents = number

export type RoleKind =
  | 'client'
  | 'preparer'
  | 'reviewer'
  | 'firmAdministrator'
  | 'seasonalStaff'

export type Permission =
  | 'return:view'
  | 'return:edit'
  | 'return:review'
  | 'return:approve'
  | 'document:view'
  | 'document:upload'
  | 'message:client'
  | 'note:internal'
  | 'request:manage'
  | 'firm:manage'

export interface Role {
  id: EntityId
  kind: RoleKind
  label: string
  description: string
  permissions: Permission[]
}

export interface Organization {
  id: EntityId
  name: string
  kind: 'taxFirm' | 'clientHousehold'
  memberIds: EntityId[]
  simulated: true
}

export interface User {
  id: EntityId
  name: string
  email: string
  avatarInitials: string
  organizationIds: EntityId[]
  roleIds: EntityId[]
  activeRoleId: EntityId
  simulated: true
}

export type ReturnStatus =
  | 'notStarted'
  | 'collectingDocuments'
  | 'preparation'
  | 'waitingOnClient'
  | 'review'
  | 'readyForApproval'
  | 'complete'

export type ReviewState =
  | 'notReady'
  | 'ready'
  | 'inReview'
  | 'changesRequested'
  | 'approved'

export type Urgency = 'low' | 'normal' | 'high' | 'critical'
export type FieldFormat = 'currency' | 'text' | 'date' | 'identifier'
export type FieldAffordance =
  | 'editable'
  | 'readOnly'
  | 'locked'
  | 'verified'
  | 'aiGenerated'
  | 'approvalRequired'

export type FieldEvidenceState =
  | 'directCopy'
  | 'calculated'
  | 'missingSource'
  | 'conflictingSources'

export interface TaxReturn {
  id: EntityId
  organizationId: EntityId
  clientId: EntityId
  taxYear: number
  returnType: 'individual' | 'business'
  title: string
  status: ReturnStatus
  statusLabel: string
  ownerId?: EntityId
  reviewerId?: EntityId
  dueDate: ISODate
  filingDeadline: ISODate
  urgency: Urgency
  reviewState: ReviewState
  blockerSummary?: string
  missingDocumentCount: number
  aiRisk: 'none' | 'low' | 'medium' | 'high'
  nextAction: string
  nextActionOwnerId?: EntityId
  sectionIds: EntityId[]
  documentIds: EntityId[]
  taskIds: EntityId[]
  issueIds: EntityId[]
  requestIds: EntityId[]
  statusEventIds: EntityId[]
  aiInsightIds: EntityId[]
  auditEventIds: EntityId[]
  simulated: true
}

export interface ReturnSection {
  id: EntityId
  returnId: EntityId
  title: string
  formReference: string
  order: number
  status: 'notStarted' | 'inProgress' | 'needsReview' | 'complete'
  fieldIds: EntityId[]
}

export interface ReturnField {
  id: EntityId
  returnId: EntityId
  sectionId: EntityId
  label: string
  formReference: string
  value: string | CurrencyCents | null
  format: FieldFormat
  affordance: FieldAffordance
  evidenceState: FieldEvidenceState
  traceabilityLinkIds: EntityId[]
  verifiedById?: EntityId
  verifiedAt?: ISODateTime
  lockReason?: string
  notes?: string
}

export type SourceDocumentKind = 'w2' | '1099INT' | '1098' | 'other'
export type DocumentProcessingState =
  | 'uploaded'
  | 'processing'
  | 'ready'
  | 'needsReview'
  | 'failed'

export interface SourceDocument {
  id: EntityId
  returnId: EntityId
  name: string
  kind: SourceDocumentKind
  issuer: string
  taxYear: number
  pageCount: number
  uploadedById: EntityId
  uploadedAt: ISODateTime
  processingState: DocumentProcessingState
  regionIds: EntityId[]
  simulated: true
}

export interface SourceDocumentRegion {
  id: EntityId
  documentId: EntityId
  page: number
  label: string
  extractedText: string
  boundingBox: {
    x: number
    y: number
    width: number
    height: number
  }
  confidence: number
  confidenceLevel: 'low' | 'medium' | 'high'
}

export interface TraceabilityLink {
  id: EntityId
  returnFieldId: EntityId
  sourceDocumentId?: EntityId
  sourceRegionId?: EntityId
  relationship: 'direct' | 'input' | 'candidate' | 'missing'
  extractedValue: string | CurrencyCents | null
  transformationStepIds: EntityId[]
  confidence: number
  status: 'unverified' | 'verified' | 'conflict' | 'missing'
  explanation: string
}

export interface TransformationStep {
  id: EntityId
  traceabilityLinkId: EntityId
  order: number
  operation: 'copy' | 'sum' | 'subtract' | 'normalize' | 'manualOverride'
  label: string
  inputValues: Array<string | CurrencyCents>
  outputValue: string | CurrencyCents
  explanation: string
  simulated: true
}

export type TaskStatus = 'open' | 'inProgress' | 'waiting' | 'complete'

export interface Task {
  id: EntityId
  returnId: EntityId
  title: string
  description: string
  status: TaskStatus
  ownerId?: EntityId
  dueDate: ISODate
  urgency: Urgency
  linkedEntityIds: EntityId[]
  nextAction: string
}

export interface TaxIssue {
  id: EntityId
  returnId: EntityId
  title: string
  description: string
  status: 'open' | 'waiting' | 'resolved'
  severity: 'info' | 'warning' | 'blocking'
  ownerId?: EntityId
  linkedFieldIds: EntityId[]
  linkedDocumentIds: EntityId[]
  nextAction: string
  nextActionOwnerId?: EntityId
  dueDate?: ISODate
  linkedAIInsightIds?: EntityId[]
  linkedRequestIds?: EntityId[]
}

export type ReturnTimelineStageId =
  | 'gettingStarted'
  | 'documentsRequested'
  | 'documentsReceived'
  | 'informationExtracted'
  | 'preparerReview'
  | 'waitingForClientClarification'
  | 'reviewerApproval'
  | 'readyToFile'
  | 'filed'

export interface ReturnTimelineStage {
  id: ReturnTimelineStageId
  returnId: EntityId
  label: string
  state: 'complete' | 'current' | 'upcoming' | 'blocked'
  happened: string
  happening: string
  next: string
  nextActionOwnerId?: EntityId
  blocked: boolean
  blocker?: string
  resolution?: string
  clientCopy: {
    happened: string
    happening: string
    next: string
    blocker?: string
    resolution?: string
  }
}

export interface Message {
  id: EntityId
  returnId: EntityId
  authorId: EntityId
  recipientIds: EntityId[]
  body: string
  visibility: 'clientVisible' | 'internal'
  createdAt: ISODateTime
  linkedEntityIds: EntityId[]
}

export interface DocumentRequest {
  id: EntityId
  returnId: EntityId
  title: string
  description: string
  status: 'draft' | 'sent' | 'viewed' | 'fulfilled' | 'cancelled'
  requestedById: EntityId
  assignedToId: EntityId
  dueDate: ISODate
  requestedDocumentKind: SourceDocumentKind
  fulfilledDocumentId?: EntityId
  linkedIssueId?: EntityId
  clientVisible: true
}

export interface StatusEvent {
  id: EntityId
  returnId: EntityId
  status: ReturnStatus
  label: string
  description: string
  ownerId?: EntityId
  nextAction: string
  nextActionOwnerId?: EntityId
  blocker?: string
  occurredAt: ISODateTime
  actorId: EntityId
  audience: 'all' | 'staff'
}

export type AIRecommendationActionKind =
  | 'accept'
  | 'edit'
  | 'reject'
  | 'requestClientInput'
  | 'inspectEvidence'

export interface AIRecommendationAction {
  id: EntityId
  kind: AIRecommendationActionKind
  label: string
  description: string
  requiresConfirmation: boolean
}

export interface AIInsight {
  id: EntityId
  returnId: EntityId
  subjectType: 'return' | 'field' | 'document' | 'issue'
  subjectId: EntityId
  title: string
  summary: string
  rationale: string
  evidenceIds: EntityId[]
  confidence: number
  confidenceLevel: 'low' | 'medium' | 'high'
  uncertainty: string
  risk: 'low' | 'medium' | 'high'
  status: 'pending' | 'accepted' | 'edited' | 'rejected'
  actions: AIRecommendationAction[]
  simulated: true
}

export interface AuditEvent {
  id: EntityId
  returnId: EntityId
  actorId: EntityId
  action:
    | 'created'
    | 'uploaded'
    | 'extracted'
    | 'edited'
    | 'verified'
    | 'requested'
    | 'messaged'
    | 'statusChanged'
    | 'approved'
  entityType: string
  entityId: EntityId
  detail: string
  occurredAt: ISODateTime
  visibility: 'clientVisible' | 'internal'
  simulated: true
}

export interface TaxReturnFixture {
  return: TaxReturn
  sections: ReturnSection[]
  fields: ReturnField[]
  documents: SourceDocument[]
  documentRegions: SourceDocumentRegion[]
  traceabilityLinks: TraceabilityLink[]
  transformationSteps: TransformationStep[]
  tasks: Task[]
  issues: TaxIssue[]
  messages: Message[]
  documentRequests: DocumentRequest[]
  statusEvents: StatusEvent[]
  aiInsights: AIInsight[]
  auditEvents: AuditEvent[]
}
