import type {
  ReviewState,
  ReturnStatus,
  TaxReturn,
  Urgency,
  User,
} from '../../types'
import {
  addDays,
  calculatePriority,
  DeterministicRandom,
  type PriorityResult,
  type PrioritySignals,
} from '../../utils'
import { organizations, roles, users } from '../fixtures/users'

export interface GeneratedReturnRecord {
  client: User
  taxReturn: TaxReturn
  priority: PriorityResult
  prioritySignals: PrioritySignals
}

export interface MockReturnFactoryOptions {
  count?: number
  seed?: number
  asOfDate?: string
}

const firstNames = [
  'Avery',
  'Casey',
  'Devon',
  'Emerson',
  'Harper',
  'Jamie',
  'Kai',
  'Morgan',
  'Parker',
  'Quinn',
] as const

const lastNames = [
  'Bennett',
  'Diaz',
  'Foster',
  'Gupta',
  'Johnson',
  'Kim',
  'Nguyen',
  'Patel',
  'Thompson',
  'Williams',
] as const

const statuses: ReturnStatus[] = [
  'notStarted',
  'collectingDocuments',
  'preparation',
  'waitingOnClient',
  'review',
  'readyForApproval',
  'complete',
]

const owners = [users.maya.id, users.alex.id, users.taylor.id] as const

const statusLabels: Record<ReturnStatus, string> = {
  notStarted: 'Not started',
  collectingDocuments: 'Collecting documents',
  preparation: 'In preparation',
  waitingOnClient: 'Waiting on client',
  review: 'Ready for review',
  readyForApproval: 'Ready for client approval',
  complete: 'Complete',
}

const nextActions: Record<ReturnStatus, string> = {
  notStarted: 'Send the initial document checklist.',
  collectingDocuments: 'Follow up on missing documents.',
  preparation: 'Review extracted values and open issues.',
  waitingOnClient: 'Wait for the requested client response.',
  review: 'Complete quality review.',
  readyForApproval: 'Ask the client to approve the return.',
  complete: 'No action required.',
}

export function generateMockReturns(
  options: MockReturnFactoryOptions = {},
): GeneratedReturnRecord[] {
  const count = options.count ?? 180
  const seed = options.seed ?? 20_250_315
  const asOfDate = options.asOfDate ?? '2026-03-10'

  if (!Number.isInteger(count) || count < 0) {
    throw new Error('Mock return count must be a non-negative integer.')
  }

  const random = new DeterministicRandom(seed)

  return Array.from({ length: count }, (_, index) => {
    const sequence = index + 1
    const returnId = `return-generated-${String(sequence).padStart(3, '0')}`
    const clientId = `user-client-${String(sequence).padStart(3, '0')}`
    const name = `${random.pick(firstNames)} ${random.pick(lastNames)}`
    const status = statuses[index % statuses.length] ?? 'preparation'
    const missingOwner = index % 11 === 0
    const blockedByClient = index % 5 === 0 || status === 'waitingOnClient'
    const highRiskAIWarning = index % 4 === 0
    const reviewerWaiting = index % 6 === 0 || status === 'review'
    const clientResponseReceived = index % 7 === 0
    const dueDate = addDays(asOfDate, random.integer(-15, 45))
    const filingDeadline = addDays(asOfDate, random.integer(7, 70))
    const ownerId = missingOwner ? undefined : random.pick(owners)
    const missingDocumentCount = random.integer(0, 4)

    const prioritySignals: PrioritySignals = {
      returnId,
      asOfDate,
      dueDate,
      filingDeadline,
      blockedByClient,
      highRiskAIWarning,
      missingOwner,
      reviewerWaiting,
      clientResponseReceived,
    }
    const priority = calculatePriority(prioritySignals)
    const client = createGeneratedClient(clientId, name, sequence)

    return {
      client,
      priority,
      prioritySignals,
      taxReturn: {
        id: returnId,
        organizationId: organizations.firm.id,
        clientId,
        taxYear: 2025,
        returnType: 'individual',
        title: `${name} · 2025 Individual Return`,
        status,
        statusLabel: statusLabels[status],
        ownerId,
        reviewerId: index % 3 === 0 ? users.alex.id : undefined,
        dueDate,
        filingDeadline,
        urgency: toUrgency(priority.level),
        reviewState: toReviewState(status, index),
        blockerSummary: blockedByClient
          ? 'Waiting for client information.'
          : highRiskAIWarning
            ? 'High-risk AI extraction needs review.'
            : undefined,
        missingDocumentCount,
        aiRisk: highRiskAIWarning
          ? 'high'
          : index % 3 === 0
            ? 'medium'
            : index % 2 === 0
              ? 'low'
              : 'none',
        nextAction: nextActions[status],
        nextActionOwnerId:
          status === 'waitingOnClient' ? clientId : ownerId,
        sectionIds: [],
        documentIds: Array.from(
          { length: Math.max(0, 5 - missingDocumentCount) },
          (_, documentIndex) => `${returnId}-document-${documentIndex + 1}`,
        ),
        taskIds: [`${returnId}-task-primary`],
        issueIds: blockedByClient || highRiskAIWarning ? [`${returnId}-issue-primary`] : [],
        requestIds: blockedByClient ? [`${returnId}-request-client`] : [],
        statusEventIds: [`${returnId}-status-current`],
        aiInsightIds: highRiskAIWarning ? [`${returnId}-ai-warning`] : [],
        auditEventIds: [`${returnId}-audit-created`],
        simulated: true,
      },
    }
  })
}

function createGeneratedClient(id: string, name: string, sequence: number): User {
  return {
    id,
    name,
    email: `client${sequence}@example.test`,
    avatarInitials: name
      .split(' ')
      .map((part) => part[0])
      .join(''),
    organizationIds: [`org-generated-household-${sequence}`],
    roleIds: [roles.client.id],
    activeRoleId: roles.client.id,
    simulated: true,
  }
}

function toUrgency(level: PriorityResult['level']): Urgency {
  return level === 'normal' ? 'normal' : level
}

function toReviewState(status: ReturnStatus, index: number): ReviewState {
  if (status === 'complete') return 'approved'
  if (status === 'readyForApproval') return 'approved'
  if (status === 'review') return index % 2 === 0 ? 'inReview' : 'changesRequested'
  if (status === 'preparation') return 'ready'
  return 'notReady'
}

export const mockReturnPortfolio = generateMockReturns()
