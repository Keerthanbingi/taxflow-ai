# TaxFlow Project Plan

## Product direction

TaxFlow will be a polished, clickable frontend prototype that follows one tax return from CPA triage through client resolution and back to CPA review. The prototype will favor a coherent end-to-end workflow over disconnected feature demos. All users, returns, documents, calculations, messages, requests, and AI outputs will be fictional and simulated.

## 1. Interpretation of all ten challenges

### 1. Source Document Traceability

The return review experience must make every displayed value defensible. Selecting a return field should reveal its source document, page and highlighted region, extracted value, any transformation, verification state, and evidence trail without forcing the reviewer to reconstruct the chain manually. The core interaction is a synchronized field-to-source review workspace.

### 2. Client and CPA Collaboration

Communication belongs to the document, issue, or request it concerns rather than a generic inbox. Threads must clearly separate client-visible messages from internal notes, identify participants and visibility, track an explicit owner and due date, and turn unresolved questions into actionable requests. Client mode must never expose internal CPA notes.

### 3. First-Time User Orientation

A new client should understand the next action within ten seconds. Their landing page should lead with one plain-language primary task, explain why it matters, show deadline and progress, and defer professional detail. Once onboarding is complete, the same area should become a return-status home rather than repeatedly showing introductory content.

### 4. Context-Preserving Navigation

Documents, return fields, questions, messages, and tasks form a connected graph. Global navigation should establish product area, while breadcrumbs, a contextual rail, deep-linkable routes, and a reliable back-to-workflow action preserve the user's place. Following a linked object should carry origin context so users can return without losing filters or the active item.

### 5. Role-Aware Experiences

TaxFlow is one product shell with audience-appropriate navigation, permissions, language, and detail. The prototype will demonstrate CPA preparer and client modes, plus a reviewer perspective where useful. A visible role/workspace switcher will make context changes explicit, including the case where a firm employee switches to their own personal return. Role switching is simulated, not authentication.

### 6. Return Status and Progress

Status is a shared process model, not a vague badge. Each stage must state what has happened, the current state, who owns the next action, what that action is, and whether a blocker exists. Clients see plain-language milestones; staff see operational detail. Both views derive from the same underlying typed status model.

### 7. Actionable CPA Dashboard

The CPA landing page should answer "What should I work on now?" It will rank work using explainable urgency signals such as blocker severity, due date, waiting time, review risk, and ownership. Filters, search, saved scope, and a direct action from every row will support volume. Counts and summaries exist only to help users decide or act; no decorative charts are planned.

### 8. Clickable versus Editable Affordances

A shared field-state language will distinguish links, editable inputs, read-only values, locked values, AI-generated suggestions, verified values, and approval-required changes. Icons, labels, borders, background treatments, cursor behavior, helper text, and focus states will reinforce one another rather than relying on color alone. The same primitives will appear across return review, client requests, and AI corrections.

### 9. Navigable Complexity

The prototype must remain useful with hundreds of items. Summary views, grouped hierarchy, search, filters, result counts, progressive disclosure, sticky context, and detail drawers will provide depth without displaying everything at once. Seeded high-volume mock data will test scanning, filtering, empty results, and movement between portfolio, return, and source detail.

### 10. Trustworthy AI

AI output must explain what happened, why it was suggested, what evidence supports it, its confidence and uncertainty, and the available human actions. Users can accept, edit, reject, or inspect evidence, with corrections preserving context and producing an audit entry. Confidence will be expressed in human terms alongside a score where useful; low-confidence results will require review rather than masquerade as certainty.

## 2. One connected CPA-to-client demonstration workflow

The main story follows CPA Maya Chen and fictional client Jordan Lee's 2025 individual return:

1. Maya opens the CPA work queue and sees Jordan's return ranked first because an AI-extracted W-2 wage has low confidence and blocks review.
2. Maya opens the return review workspace. The wage field, extracted value, W-2 page region, and normalization step appear side by side.
3. Maya inspects the AI evidence and uncertainty. The employer name is readable, but the wage box is partially obscured.
4. Maya creates a client-visible clarification request attached to the document and field, assigns the next action to Jordan, and optionally adds a separate internal note for the reviewer.
5. The return status changes to "Waiting on client," naming Jordan as owner and showing the exact next action. Maya can return to the same queue context.
6. The role switcher enters client mode. Jordan lands on a first-time orientation page with "Confirm your W-2 wages" as the primary action.
7. Jordan opens the request. Contextual navigation shows the related document and return step without exposing internal notes or staff-only detail.
8. Jordan reviews the simulated W-2, enters the corrected fictional amount, and submits a response. A success state explains what happens next.
9. The return status changes to "CPA review," with Maya as the next owner. Switching back to CPA mode returns Maya to the preserved review context.
10. Maya compares the response with the original extraction, approves the correction, verifies the field, and resolves the issue. The traceability trail records the simulated source, correction, and approval.
11. The return timeline shows the resolved blocker and the next stage, demonstrating a consistent status model across both roles.

This workflow exercises all ten challenges through one connected narrative rather than ten isolated screens.

## 3. Screen and route map

| Route | Audience | Screen | Purpose |
| --- | --- | --- | --- |
| `/` | Any | Context redirect | Redirect to the active simulated workspace. |
| `/cpa/work` | CPA/reviewer | Actionable work queue | Rank, search, filter, and open owned work. |
| `/cpa/returns/:returnId` | CPA/reviewer | Return overview | Show status, blockers, milestones, documents, and next actions. |
| `/cpa/returns/:returnId/review` | CPA/reviewer | Return review workspace | Review fields and synchronized source evidence. |
| `/cpa/returns/:returnId/review/:fieldId` | CPA/reviewer | Field evidence deep link | Open a specific field with preserved review context. |
| `/cpa/returns/:returnId/issues/:issueId` | CPA/reviewer | Issue workspace | Review linked request, messages, evidence, and ownership. |
| `/cpa/returns/:returnId/documents/:documentId` | CPA/reviewer | Document detail | Inspect document metadata, extracted fields, and linked issues. |
| `/client/home` | Client | First-run/client home | Orient the client and surface one primary next action. |
| `/client/returns/:returnId` | Client | Client return status | Explain progress, completed milestones, blockers, and next owner. |
| `/client/requests/:requestId` | Client | Request response | Resolve a contextual request with only client-safe information. |
| `/client/documents/:documentId` | Client | Client document view | Preview a document and its client-visible requests. |
| `*` | Any | Not found | Offer a safe route back to the current workspace. |

Search parameters such as `from`, `filter`, `field`, and `thread` may preserve origin context and make key prototype states deep-linkable.

## 4. Proposed React component structure

```text
App
├── AppRouter
├── WorkspaceProvider
│   ├── RoleWorkspaceSwitcher
│   └── SimulationDisclosure
├── AppShell
│   ├── GlobalHeader
│   ├── RoleAwareNavigation
│   ├── Breadcrumbs
│   ├── ContextReturnBar
│   └── ToastRegion
├── CPA features
│   ├── WorkQueuePage
│   │   ├── WorkQueueToolbar
│   │   ├── PriorityExplanation
│   │   ├── WorkItemList
│   │   └── WorkItemRow
│   ├── ReturnOverviewPage
│   │   ├── ReturnStatusHeader
│   │   ├── ProgressTimeline
│   │   ├── BlockerPanel
│   │   └── NextActionCard
│   ├── ReturnReviewPage
│   │   ├── ReturnFieldNavigator
│   │   ├── TraceabilityPanel
│   │   ├── SourceDocumentViewer
│   │   ├── TransformationSteps
│   │   └── AIRecommendationPanel
│   └── IssueWorkspacePage
│       ├── ContextSummary
│       ├── ConversationThread
│       ├── VisibilityComposer
│       └── OwnershipControl
├── Client features
│   ├── ClientHomePage
│   │   ├── WelcomeOrientation
│   │   ├── PrimaryNextAction
│   │   └── ClientProgressSummary
│   ├── ClientReturnPage
│   │   └── AudienceAwareTimeline
│   └── RequestResponsePage
│       ├── RequestContext
│       ├── ClientSafeDocumentPreview
│       └── ResponseForm
└── Shared UI
    ├── StatusBadge
    ├── OwnerLabel
    ├── FieldState
    ├── ConfidenceIndicator
    ├── EvidenceList
    ├── SearchField
    ├── FilterMenu
    ├── EmptyState
    ├── ErrorState
    ├── LoadingState
    └── Button, IconButton, Dialog, Drawer, Tooltip
```

Feature folders should own their pages and domain-specific components. Shared UI should contain only genuinely reusable primitives. Route-level pages coordinate data and state; presentational components should receive typed props.

## 5. Proposed TypeScript domain model

```ts
type UserRole = 'client' | 'preparer' | 'reviewer' | 'firmAdmin' | 'seasonalStaff';
type WorkspaceKind = 'firm' | 'personal';
type ReturnStage =
  | 'notStarted'
  | 'collectingDocuments'
  | 'preparation'
  | 'waitingOnClient'
  | 'review'
  | 'readyForApproval'
  | 'complete';
type FieldState =
  | 'editable'
  | 'readOnly'
  | 'locked'
  | 'aiGenerated'
  | 'verified'
  | 'approvalRequired';
type Visibility = 'clientVisible' | 'internal';
type ConfidenceLevel = 'high' | 'medium' | 'low';
type IssueStatus = 'open' | 'waiting' | 'resolved';

interface User {
  id: string;
  name: string;
  role: UserRole;
  workspace: WorkspaceKind;
  avatarInitials: string;
}

interface TaxReturn {
  id: string;
  clientId: string;
  taxYear: number;
  returnType: 'individual' | 'business';
  stage: ReturnStage;
  stageLabel: string;
  ownerId: string;
  nextAction: NextAction;
  blockerIds: string[];
  documentIds: string[];
  fieldIds: string[];
  milestoneIds: string[];
}

interface NextAction {
  id: string;
  label: string;
  description: string;
  ownerId: string;
  dueAt?: string;
  route: string;
}

interface SourceDocument {
  id: string;
  returnId: string;
  name: string;
  kind: 'W2' | '1099INT' | '1099NEC' | 'K1' | 'other';
  pageCount: number;
  processingState: 'ready' | 'processing' | 'needsReview' | 'failed';
  uploadedAt: string;
  previewAsset: string;
}

interface ReturnField {
  id: string;
  returnId: string;
  label: string;
  formReference: string;
  value: string;
  format: 'currency' | 'text' | 'date' | 'identifier';
  state: FieldState;
  traceId: string;
}

interface TraceabilityRecord {
  id: string;
  fieldId: string;
  documentId: string;
  sourcePage: number;
  sourceSection: string;
  boundingBox: { x: number; y: number; width: number; height: number };
  extractedValue: string;
  transformations: TransformationStep[];
  confidence: AIConfidence;
  evidence: EvidenceItem[];
  auditEvents: AuditEvent[];
}

interface TransformationStep {
  id: string;
  label: string;
  input: string;
  output: string;
  explanation: string;
}

interface AIConfidence {
  score: number;
  level: ConfidenceLevel;
  uncertainty: string;
}

interface AIRecommendation {
  id: string;
  subjectId: string;
  summary: string;
  rationale: string;
  confidence: AIConfidence;
  evidence: EvidenceItem[];
  availableActions: Array<'accept' | 'edit' | 'reject' | 'requestClientInput'>;
  status: 'pending' | 'accepted' | 'edited' | 'rejected';
}

interface EvidenceItem {
  id: string;
  label: string;
  detail: string;
  sourceRoute: string;
}

interface Issue {
  id: string;
  returnId: string;
  title: string;
  status: IssueStatus;
  severity: 'info' | 'warning' | 'blocking';
  ownerId: string;
  linkedObjectIds: string[];
  threadId: string;
  dueAt?: string;
}

interface MessageThread {
  id: string;
  returnId: string;
  linkedObjectIds: string[];
  messages: Message[];
}

interface Message {
  id: string;
  authorId: string;
  body: string;
  visibility: Visibility;
  createdAt: string;
}

interface Milestone {
  id: string;
  label: string;
  state: 'complete' | 'current' | 'upcoming' | 'blocked';
  audienceDescription: { client: string; staff: string };
  ownerId?: string;
  completedAt?: string;
}

interface WorkItem {
  id: string;
  returnId: string;
  title: string;
  ownerId: string;
  dueAt?: string;
  blockerSeverity: number;
  waitingDays: number;
  reviewRisk: number;
  priorityScore: number;
  priorityReasons: string[];
  actionRoute: string;
}

interface AuditEvent {
  id: string;
  actorId: string;
  action: string;
  detail: string;
  occurredAt: string;
  simulated: true;
}
```

Tagged unions can refine field values, async states, and role-specific views during implementation. Permission checks should be explicit selectors over mock roles so internal content is filtered before rendering.

## 6. Required mock data

- Fictional users: CPA preparer Maya Chen, reviewer Theo Brooks, client Jordan Lee, and a firm employee with both firm and personal workspaces.
- One fully connected hero return for Jordan's 2025 Form 1040 workflow.
- Several secondary returns at distinct stages to prove status consistency.
- At least 250 generated work items/documents for scale testing, with deterministic IDs and varied statuses.
- Fictional W-2, 1099-INT, 1099-NEC, and K-1 document records with safe placeholder previews.
- Return fields in every affordance state: editable, read-only, locked, verified, AI-generated, and approval-required.
- Trace records with page references, bounding boxes, extracted values, transformations, confidence, uncertainty, and evidence.
- Client-visible messages and internal notes attached to the same issue to prove visibility enforcement.
- Open, waiting, resolved, overdue, blocked, and unassigned requests.
- Milestone timelines at collecting, preparation, waiting, review, approval, and complete stages.
- AI recommendations at high, medium, and low confidence, including accepted, edited, rejected, error, and awaiting-review examples.
- Async fixtures for loading, empty, no-results, error, and success states.
- A deterministic priority-ranking dataset with human-readable reasons for each score.
- A short simulated-behavior disclosure available from every workspace.

Mock asynchronous functions should return typed promises, introduce short deterministic delays, and support explicit success/error scenarios without network calls.

## 7. Day 1 implementation plan

**Goal: establish the product language and a navigable end-to-end skeleton.**

1. Convert the existing JavaScript Vite project to strict TypeScript without changing the project root.
2. Add React Router and Lucide React only if they are not already installed.
3. Define CSS custom properties for color, typography, spacing, radius, elevation, focus, and semantic field/status states.
4. Build accessible shared primitives and the responsive app shell.
5. Define core domain types, fictional hero data, deterministic data generators, permission selectors, and mocked async state helpers.
6. Implement simulated role/workspace switching with clear context labels.
7. Build the CPA work queue with search, filters, priority reasons, loading, empty, error, and no-results states.
8. Build client first-run home and the shared return-progress model.
9. Wire routes and context-preserving navigation for the hero workflow.
10. Validate keyboard navigation, responsive layout, strict TypeScript, lint, and build.

**Day 1 exit:** Maya can open Jordan's prioritized work item; Jordan can see one clear next action; both roles share a coherent shell and status vocabulary.

## 8. Day 2 implementation plan

**Goal: make the central traceability and collaboration workflow genuinely clickable.**

1. Build the return review workspace with field navigation, source preview, highlighted region, extraction details, and transformation steps.
2. Implement the shared affordance system across field rows and detail views.
3. Add trustworthy AI recommendation cards with evidence, confidence, uncertainty, and accept/edit/reject/request actions.
4. Build the contextual issue workspace and visibility-aware conversation thread.
5. Add request creation, ownership, due date, internal note, and client-visible message interactions using local state.
6. Build the client request response screen with safe document context and success confirmation.
7. Connect request submission to simulated status, ownership, audit trail, and return-to-context updates.
8. Ensure internal notes are removed from client-facing selectors and cannot appear in client routes.
9. Add deep links, breadcrumbs, contextual return bars, and filter/origin restoration.
10. Validate all primary and alternate states, including AI correction and rejection.

**Day 2 exit:** the full CPA-to-client-to-CPA story works without page dead ends, and every AI-assisted value has a usable evidence and correction path.

## 9. Day 3 implementation plan

**Goal: harden, polish, and prepare the three-minute demonstration.**

1. Exercise search, filters, grouping, progressive disclosure, and detail navigation against 250+ deterministic items.
2. Refine responsive behavior, spacing, typography, hierarchy, microcopy, and interaction feedback.
3. Audit role permissions and verify internal notes never render in client mode.
4. Audit accessibility: semantic landmarks, labels, keyboard paths, focus management, visible focus, contrast, reduced motion, and screen-reader announcements.
5. Complete loading, empty, no-results, error, success, locked, and disabled states.
6. Add clear simulated-data and simulated-AI disclosure plus a concise README implementation note.
7. Add targeted tests for priority ranking, role filtering, status ownership, and critical workflow interactions if a test framework is configured or approved.
8. Run strict TypeScript, lint, tests, and production build; fix all errors.
9. Manually rehearse the hero flow at desktop and narrow viewport widths.
10. Remove dead ends, placeholder copy, console errors, accidental real-looking information, and nonessential visual noise.

**Day 3 exit:** a reviewer can understand and complete the core story in three minutes, while secondary data demonstrates scale and edge cases.

## 10. Three-minute demonstration flow

| Time | Demonstration |
| --- | --- |
| 0:00-0:25 | Open Maya's CPA work queue. Show Jordan ranked first and expand the plain-language priority reasons: blocking W-2 uncertainty, due date, and next owner. |
| 0:25-0:55 | Open Jordan's return review. Select wages and show the return field, extracted amount, exact W-2 page region, transformation, confidence, uncertainty, and evidence side by side. |
| 0:55-1:20 | Choose "Request client input." Send a client-visible request attached to the field, then add a visibly internal CPA note. Show status changing to "Waiting on Jordan" with owner and next action. |
| 1:20-1:45 | Switch to Jordan's client workspace. Show the first-run home identifying one primary action within ten seconds, then open the linked request while preserving context. Confirm that the internal note is absent. |
| 1:45-2:10 | Enter a corrected fictional wage, submit, and show success plus the plain-language next step. Show return status moving to CPA review with Maya as owner. |
| 2:10-2:40 | Switch back to Maya and return to the same field. Compare source extraction and client response, edit/approve the AI suggestion, and verify the field. Show the audit trail and resolved blocker. |
| 2:40-3:00 | Return to the work queue, demonstrate search/filter behavior at scale, and close with the role-aware status timeline and simulated-behavior disclosure. |

## 11. Delivery risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Ten challenges create excessive scope | Many shallow screens with no convincing workflow | Use one hero story that exercises all ten; defer secondary detail that does not strengthen it. |
| Existing project is JavaScript | TypeScript conversion can consume setup time | Convert once on Day 1, enable strict settings, and keep domain/data boundaries small. |
| Document previews could look like real tax documents | Privacy or realism concerns | Use clearly fictional, purpose-built placeholder previews with simulated labels and no real identifiers. |
| Role leakage exposes internal notes | Core trust and permissions failure | Filter data through audience selectors before render and test client routes explicitly. |
| Status labels drift between screens | Confusing shared mental model | Centralize stages, audience copy, owner, blocker, and next action in one typed model. |
| AI confidence becomes decorative | Reviewers cannot judge or correct output | Require evidence, uncertainty, rationale, and actions in the AI output contract. |
| High-volume mock data harms performance | Search and list interactions feel unrealistic | Generate deterministic data once, memoize derived filtering/ranking, and paginate or window only if needed. |
| Navigation loses origin state | Connected flow becomes disorienting | Use route parameters/search state and explicit context return links; test deep links directly. |
| Three-day polish pressure | Accessibility and edge states get skipped | Build shared accessible primitives early and reserve Day 3 for audit and rehearsal. |
| Adding dependencies violates constraints | Setup instability and unnecessary complexity | Limit additions to specified technology and request approval for any other dependency. |

## 12. Definition of done

- The prototype runs locally from the `taxflow-ai` root and builds without errors.
- Strict TypeScript and lint checks pass.
- The three-minute hero workflow is fully clickable from CPA queue to client response to CPA verification.
- Every return status communicates state, owner, next action, and blocker where applicable.
- Every AI recommendation communicates what happened, rationale, evidence, confidence, uncertainty, and available actions.
- Traceability connects a return field to a fictional source document, exact page/region, extracted value, and transformation.
- Internal CPA notes never appear in client mode.
- Role switching clearly communicates current role and workspace without implying real authentication.
- Editable, read-only, locked, verified, AI-generated, and approval-required states are visually and semantically consistent across screens.
- Search, filtering, hierarchy, and progressive disclosure work against at least 250 mock items.
- Context is preserved across the key document, request, message, task, and return routes.
- Loading, empty, no-results, error, success, and disabled/locked states are demonstrable where relevant.
- Keyboard navigation, visible focus, semantic labels, and responsive layouts have been manually verified.
- All people, values, documents, AI outputs, calculations, and network behavior are clearly fictional or simulated.
- The README explains what is interactive and what is mocked.
- No real backend, authentication, OCR, AI API, filing, tax calculation, client information, or credentials are used.
- `package.json` and `src` remain directly inside the root, and no nested `taxflow-ai` directory exists.

## 13. Expected final folder structure

```text
taxflow-ai/
├── .git/
├── AGENTS.md
├── PROJECT_PLAN.md
├── README.md
├── docs/
│   └── case-study.pdf
├── public/
│   ├── mock-documents/
│   └── ...
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── features/
│   │   ├── collaboration/
│   │   ├── documents/
│   │   ├── onboarding/
│   │   ├── returns/
│   │   ├── review/
│   │   ├── status/
│   │   └── work-queue/
│   ├── data/
│   │   ├── fixtures/
│   │   ├── generators/
│   │   └── mockApi.ts
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── global.css
│   │   └── utilities.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

The exact feature split may evolve as implementation reveals genuine reuse, but the root location, strict TypeScript boundary, role-safe data flow, and separation of app shell, features, shared UI, mock data, types, and styles should remain stable.
