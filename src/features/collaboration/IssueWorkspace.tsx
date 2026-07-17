import { useMemo, useState, type FormEvent } from 'react'
import { AlertTriangle, ArrowLeft, Bot, CalendarDays, Check, FileQuestion, FileText, Link2, LockKeyhole, MessageSquare, RotateCcw, Send } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { jordanAIInsights, jordanDocumentRequests, jordanIssues, jordanMessages, jordanReturn, jordanReturnFields, jordanReturnTimeline, jordanSourceDocuments, users } from '../../data'
import type { DocumentRequest, Message, TaxIssue } from '../../types'
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, SelectField } from '../../components/ui'
import { useRole } from '../../app/role-context'
import { ReturnStatusTimeline } from '../status/ReturnStatusTimeline'
import { runMockCollaborationAction } from './mockCollaboration'
import './collaboration.css'

type ComposerMode = 'clientVisible' | 'internal'
type ActionKind = 'message' | 'request' | 'assign' | 'resolve'

const dateTime = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
const people = Object.fromEntries(Object.values(users).map((user) => [user.id, user]))

export function IssueWorkspace() {
  const { issueId } = useParams()
  const [params] = useSearchParams()
  const { activeRole, activeUser } = useRole()
  const isClient = activeRole.kind === 'client'
  const fixtureIssue = jordanIssues.find((item) => item.id === issueId)
  const [issue, setIssue] = useState<TaxIssue | undefined>(fixtureIssue)
  const [messages, setMessages] = useState<Message[]>(() => jordanMessages.filter((message) => message.linkedEntityIds.includes(issueId ?? '')))
  const [requests, setRequests] = useState<DocumentRequest[]>(() => jordanDocumentRequests.filter((request) => request.linkedIssueId === issueId))
  const [mode, setMode] = useState<ComposerMode>('clientVisible')
  const [messageBody, setMessageBody] = useState('')
  const [assignee, setAssignee] = useState(fixtureIssue?.nextActionOwnerId ?? users.maya.id)
  const [requestTitle, setRequestTitle] = useState('Confirm your First Community Bank statement')
  const [pending, setPending] = useState<ActionKind | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [retryAction, setRetryAction] = useState<(() => void) | null>(null)
  const [simulateFailure, setSimulateFailure] = useState(false)

  const linkedField = jordanReturnFields.find((field) => fixtureIssue?.linkedFieldIds.includes(field.id))
  const linkedDocument = jordanSourceDocuments.find((document) => fixtureIssue?.linkedDocumentIds.includes(document.id))
  const linkedInsight = jordanAIInsights.find((insight) => fixtureIssue?.linkedAIInsightIds?.includes(insight.id))
  const visibleMessages = useMemo(() => isClient ? messages.filter((message) => message.visibility === 'clientVisible') : messages, [isClient, messages])
  const returnFieldId = params.get('field') ?? linkedField?.id ?? 'field-interest'
  const returnUrl = `/returns/${jordanReturn.id}?field=${encodeURIComponent(returnFieldId)}`

  if (!issue) return <EmptyState title="Issue not found" description="This issue is not part of Jordan Lee’s simulated return." action={<Link to={returnUrl}><Button>Return to Review</Button></Link>} />
  const currentIssue = issue

  async function perform(kind: ActionKind, action: () => void, successMessage: string, shouldFail = simulateFailure) {
    setPending(kind); setError(null); setSuccess(null)
    try {
      await runMockCollaborationAction(undefined, shouldFail)
      action(); setSuccess(successMessage); setSimulateFailure(false); setRetryAction(null)
    } catch {
      setError('The simulated send failed. Nothing changed.')
      setRetryAction(() => () => { setSimulateFailure(false); void perform(kind, action, successMessage, false) })
    } finally { setPending(null) }
  }

  function sendMessage(event: FormEvent) {
    event.preventDefault()
    const body = messageBody.trim()
    if (!body) return
    const next: Message = { id: `session-message-${messages.length + 1}`, returnId: jordanReturn.id, authorId: activeUser.id, recipientIds: mode === 'internal' ? [users.alex.id] : [users.jordan.id], body, visibility: mode, createdAt: new Date().toISOString(), linkedEntityIds: [currentIssue.id, linkedField?.id ?? '', linkedDocument?.id ?? ''].filter(Boolean) }
    void perform('message', () => { setMessages((current) => [...current, next]); setMessageBody('') }, mode === 'internal' ? 'Internal firm note added.' : 'Client-visible message sent.')
  }

  function createRequest() {
    const next: DocumentRequest = { id: `session-request-${requests.length + 1}`, returnId: jordanReturn.id, title: requestTitle.trim() || 'Client clarification', description: 'Please clarify which bank statement is current and provide a corrected copy if one exists.', status: 'sent', requestedById: activeUser.id, assignedToId: users.jordan.id, dueDate: '2026-03-13', requestedDocumentKind: '1099INT', linkedIssueId: currentIssue.id, clientVisible: true }
    void perform('request', () => setRequests((current) => [...current, next]), 'Simulated document request created and assigned to Jordan.')
  }

  function assignNextAction() {
    void perform('assign', () => setIssue((current) => current ? { ...current, nextActionOwnerId: assignee, ownerId: assignee, nextAction: assignee === users.jordan.id ? 'Jordan confirms whether a corrected statement was issued.' : 'Review the client clarification and resolve the interest conflict.' } : current), `Next action assigned to ${people[assignee]?.name ?? 'the selected owner'}.`)
  }

  function toggleResolved() {
    const resolving = currentIssue.status !== 'resolved'
    void perform('resolve', () => setIssue((current) => current ? { ...current, status: resolving ? 'resolved' : 'open' } : current), resolving ? 'Issue marked resolved.' : 'Issue reopened.')
  }

  return (
    <div className="issue-page">
      <div className="issue-page__topbar"><Link className="inline-action" to={returnUrl}><ArrowLeft size={16} aria-hidden="true" /> Return to Review</Link><span>Restores {linkedField?.label ?? 'selected field'}</span></div>
      <header className="issue-header"><div><p className="eyebrow">Jordan Lee · 2025 return issue</p><h1>{issue.title}</h1><p>{isClient ? 'Your CPA needs one clarification before review can continue.' : issue.description}</p><div><Badge tone={issue.status === 'resolved' ? 'success' : 'danger'} dot>{issue.status}</Badge><Badge tone="warning" dot>{issue.severity}</Badge></div></div><Button variant={issue.status === 'resolved' ? 'secondary' : 'primary'} loading={pending === 'resolve'} disabled={isClient || pending !== null} leadingIcon={issue.status === 'resolved' ? <RotateCcw size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />} onClick={toggleResolved}>{issue.status === 'resolved' ? 'Reopen issue' : 'Resolve issue'}</Button></header>

      {pending && <div className="issue-processing" role="status"><LoadingState label="Updating the simulated workflow…" /></div>}
      {error && <ErrorState title="Collaboration action failed" description={error} onRetry={retryAction ?? undefined} />}
      {success && <div className="issue-success" role="status"><Check size={18} aria-hidden="true" />{success}</div>}

      <div className="issue-layout">
        <div className="issue-main">
          <Card className="issue-context-card"><dl className="issue-facts"><div><dt>Connected return</dt><dd><Link to={returnUrl}>{jordanReturn.title}</Link></dd></div><div><dt>Connected field</dt><dd><Link to={returnUrl}>{linkedField?.label}</Link></dd></div><div><dt>Connected document</dt><dd><Link to={`/documents/${linkedDocument?.id}?from=issue&field=${returnFieldId}`}>{linkedDocument?.name}</Link></dd></div><div><dt>Current owner</dt><dd>{people[issue.ownerId ?? '']?.name ?? 'Unassigned'}</dd></div><div><dt>Who acts next</dt><dd>{people[issue.nextActionOwnerId ?? '']?.name ?? 'Unassigned'}</dd></div><div><dt>Due date</dt><dd><CalendarDays size={15} aria-hidden="true" /> Mar 13, 2026</dd></div></dl><div className="issue-next-action"><AlertTriangle size={18} aria-hidden="true" /><div><strong>{isClient ? 'What we need from you' : 'Current blocker and resolution'}</strong><p>{isClient ? 'Confirm whether First Community Bank sent a corrected statement.' : issue.nextAction}</p></div></div></Card>

          <section className="conversation" aria-labelledby="conversation-title"><header><div><p className="eyebrow">Contextual collaboration</p><h2 id="conversation-title">Message history</h2></div><Badge tone="neutral">{visibleMessages.length} messages</Badge></header><ol>{visibleMessages.map((message) => { const author = people[message.authorId]; return <li key={message.id} className={message.visibility === 'internal' ? 'conversation-message conversation-message--internal' : 'conversation-message'}><div className="conversation-message__meta"><strong>{author?.name ?? 'TaxFlow user'}</strong><span>{dateTime.format(new Date(message.createdAt))}</span></div>{message.visibility === 'internal' && <div className="internal-visibility"><LockKeyhole size={14} aria-hidden="true" /><strong>Internal firm note</strong> · Visible only to Northstar staff</div>}<p>{message.body}</p></li>})}</ol></section>

          {!isClient && <Card className="composer"><div className="composer__modes" role="group" aria-label="Composer visibility"><button type="button" aria-pressed={mode === 'clientVisible'} onClick={() => { setMode('clientVisible'); setMessageBody('') }}><MessageSquare size={16} aria-hidden="true" /> Client-visible message</button><button type="button" aria-pressed={mode === 'internal'} onClick={() => { setMode('internal'); setMessageBody('') }}><LockKeyhole size={16} aria-hidden="true" /> Internal firm note</button></div><p className={mode === 'internal' ? 'composer__visibility composer__visibility--internal' : 'composer__visibility'}>{mode === 'internal' ? 'Only Northstar staff can see this note. Jordan will never receive it.' : 'Jordan can see this message. Use plain language and avoid internal tax jargon.'}</p><form onSubmit={sendMessage}><label htmlFor="issue-message">{mode === 'internal' ? 'Internal note' : 'Message to Jordan'}</label><textarea id="issue-message" value={messageBody} onChange={(event) => setMessageBody(event.target.value)} placeholder={mode === 'internal' ? 'Add reviewer context…' : 'Ask a clear clarification question…'} required aria-describedby="issue-message-help" /><small id="issue-message-help">{messageBody.trim() ? 'Ready to send using the simulated workflow.' : 'Enter a message to enable Send.'}</small><div><label className="simulate-failure"><input type="checkbox" checked={simulateFailure} onChange={(event) => setSimulateFailure(event.target.checked)} /> Simulate next send failure</label><Button type="submit" loading={pending === 'message'} disabled={pending !== null || !messageBody.trim()} aria-describedby="issue-message-help" leadingIcon={<Send size={16} aria-hidden="true" />}>Send</Button></div></form></Card>}
        </div>

        <aside className="issue-related" aria-label="Related items and actions">
          <Card title="Related items"><nav><Link to={returnUrl}><FileText size={16} aria-hidden="true" /><span>Return and field<strong>{linkedField?.label}</strong></span></Link><Link to={`/documents/${linkedDocument?.id}?from=issue&field=${returnFieldId}`}><FileText size={16} aria-hidden="true" /><span>Source document<strong>{linkedDocument?.name}</strong></span></Link><Link to={returnUrl}><Bot size={16} aria-hidden="true" /><span>AI recommendation<strong>{linkedInsight?.title}</strong></span></Link>{requests.map((request) => <Link key={request.id} to={`/client/requests/${request.id}?from=issue&field=${returnFieldId}`}><FileQuestion size={16} aria-hidden="true" /><span>Outstanding request<strong>{request.title}</strong></span></Link>)}</nav></Card>
          {!isClient && <Card title="Assign next action"><SelectField label="Owner" value={assignee} onChange={(event) => setAssignee(event.target.value)} options={[{ label: 'Maya Chen — me', value: users.maya.id }, { label: 'Alex Rivera — reviewer', value: users.alex.id }, { label: 'Jordan Lee — client', value: users.jordan.id }]} /><Button variant="secondary" loading={pending === 'assign'} disabled={pending !== null} onClick={assignNextAction}>Update owner</Button></Card>}
          {!isClient && <Card title="Create client request"><label className="issue-request-label">Request title<input value={requestTitle} onChange={(event) => setRequestTitle(event.target.value)} aria-describedby="request-action-help" /></label><Button variant="secondary" loading={pending === 'request'} disabled={pending !== null || !requestTitle.trim()} aria-describedby="request-action-help" leadingIcon={<Link2 size={16} aria-hidden="true" />} onClick={createRequest}>Create simulated request</Button><small id="request-action-help">{requestTitle.trim() ? 'No file storage or real message is used.' : 'Enter a request title to enable this action.'}</small></Card>}
          {isClient && <Card title="Your next action"><p>Open the outstanding request and confirm which statement is current.</p><Link className="inline-action" to={`/client/requests/${requests[0]?.id}?from=issue&field=${returnFieldId}`}>Open request <FileQuestion size={16} aria-hidden="true" /></Link></Card>}
        </aside>
      </div>
      <ReturnStatusTimeline stages={jordanReturnTimeline} audience={isClient ? 'client' : 'staff'} compact />
    </div>
  )
}
