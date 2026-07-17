import { ArrowLeft, FileText, Home, Inbox, MessageSquareText } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { jordanDocumentRequests, jordanMessages, jordanReturn, jordanReturnTimeline, jordanSourceDocuments } from '../../data'
import { Badge, Button, Card, EmptyState } from '../../components/ui'
import { ReturnStatusTimeline } from '../status/ReturnStatusTimeline'

function Placeholder({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="placeholder-page">
      <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="placeholder-page__intro">{description}</p>
      <Card>{children ?? <EmptyState title="Detailed workspace coming next" description="This route is intentionally available for safe navigation, but its full workflow is outside Day 1 Task 4." />}</Card>
    </div>
  )
}

export function ClientHome() {
  const interestRequest = jordanDocumentRequests.find((request) => request.id === 'request-interest-clarification')
  const clientMessages = jordanMessages.filter((message) => message.visibility === 'clientVisible')
  return <div className="placeholder-page client-home"><p className="eyebrow">Jordan Lee · Client home</p><h1>Your 2025 return needs one quick answer</h1><p className="placeholder-page__intro">Only information relevant to you appears here. Internal firm notes and operational tax detail are excluded.</p><Card><div className="placeholder-summary"><div><Badge tone="warning" dot>Waiting for you</Badge><h2>Confirm which bank statement is current</h2><p>Maya found two possible interest amounts. Tell her whether First Community Bank sent a corrected statement.</p></div><Link className="inline-action" to={`/client/requests/${interestRequest?.id ?? 'request-interest-clarification'}?from=home&field=field-interest`}>Answer request <Inbox size={17} aria-hidden="true" /></Link></div></Card><Card><div className="placeholder-summary"><div><Badge tone="info" dot>{clientMessages.length} client-visible messages</Badge><h2>Your conversation with Northstar</h2><p>Messages shown here are safe for your client workspace. Firm-only notes are never included.</p></div><Link className="inline-action" to={`/returns/${jordanReturn.id}/issues/issue-interest-conflict?field=field-interest`}><MessageSquareText size={17} aria-hidden="true" /> View conversation</Link></div></Card><ReturnStatusTimeline stages={jordanReturnTimeline} audience="client" /></div>
}

export function RequestPage() {
  const { requestId } = useParams()
  const request = jordanDocumentRequests.find((item) => item.id === requestId)
  return <Placeholder eyebrow="Client request" title={request?.title ?? 'Document request'} description={request?.description ?? 'This request is simulated and does not upload real tax documents.'}><div className="placeholder-summary"><div><Badge tone="warning" dot>{request?.status ?? 'Sent'}</Badge><h2>What happens next</h2><p>Due {request?.dueDate ?? 'soon'} · Your response would return this item to Maya for review. No real upload occurs.</p></div><Link className="inline-action" to={`/returns/${jordanReturn.id}/issues/${request?.linkedIssueId ?? 'issue-interest-conflict'}?field=field-interest`}><ArrowLeft size={17} aria-hidden="true" /> Back to conversation</Link></div></Placeholder>
}

export function DocumentPage() {
  const { documentId } = useParams()
  const document = jordanSourceDocuments.find((item) => item.id === documentId)
  return <Placeholder eyebrow="Source document" title={document?.name ?? 'Source document'} description={document ? `${document.issuer} · ${document.taxYear} · ${document.pageCount} page${document.pageCount === 1 ? '' : 's'}` : 'This deep link is stable even when a document is not in the sample fixture.'}><div className="placeholder-summary"><div><Badge tone={document?.processingState === 'needsReview' ? 'warning' : 'success'} dot>{document?.processingState ?? 'Route available'}</Badge><h2>Connected return context</h2><p>This fictional document supports Jordan Lee’s 2025 return. Return to the taxable-interest field without losing selection.</p></div><Link className="inline-action" to={`/returns/${jordanReturn.id}?field=field-interest`}><FileText size={17} aria-hidden="true" /> Return to Review</Link></div></Placeholder>
}

export function NotFoundPage() {
  const location = useLocation()
  return <Placeholder eyebrow="Navigation" title="We couldn’t find that page" description={`The TaxFlow prototype has no page at ${location.pathname}. Your selected role and workspace are still intact.`}><EmptyState title="Choose a safe place to continue" description="Return to the appropriate home screen or use the role switcher in the header." action={<Link to="/"><Button leadingIcon={<Home size={17} aria-hidden="true" />}>Go to my home</Button></Link>} /></Placeholder>
}
