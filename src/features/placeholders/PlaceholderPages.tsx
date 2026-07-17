import { ArrowLeft, FileText, Home, Inbox, TriangleAlert } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { jordanDocumentRequests, jordanIssues, jordanReturn, jordanSourceDocuments, users } from '../../data'
import { Badge, Button, Card, EmptyState } from '../../components/ui'

function Placeholder({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="placeholder-page">
      <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="placeholder-page__intro">{description}</p>
      <Card>{children ?? <EmptyState title="Detailed workspace coming next" description="This route is intentionally available for safe navigation, but its full workflow is outside Day 1 Task 4." />}</Card>
    </div>
  )
}

export function ReturnPage() {
  const { returnId } = useParams()
  const isJordan = returnId === jordanReturn.id
  return <Placeholder eyebrow="Return workspace placeholder" title={isJordan ? jordanReturn.title : '2025 Individual Return'} description="The shell preserves this return context while detailed tax fields and source traceability are built in a later task.">{isJordan && <div className="placeholder-summary"><div><Badge tone="brand" dot>{jordanReturn.statusLabel}</Badge><h2>{users.jordan.name}</h2><p><strong>Next action:</strong> {jordanReturn.nextAction}</p><p><strong>Owner:</strong> Maya Chen · <strong>Due:</strong> March 20, 2026</p></div><Link className="inline-action" to={`/returns/${jordanReturn.id}/issues/${jordanIssues[0]?.id ?? 'issue-interest-conflict'}`}>Open priority issue <TriangleAlert size={17} aria-hidden="true" /></Link></div>}</Placeholder>
}

export function IssuePage() {
  const { issueId } = useParams()
  const issue = jordanIssues.find((item) => item.id === issueId)
  return <Placeholder eyebrow="Issue placeholder" title={issue?.title ?? 'Return issue'} description={issue?.description ?? 'This issue route is ready for the future resolution workspace.'}><div className="placeholder-summary"><div><Badge tone={issue?.severity === 'blocking' ? 'danger' : 'warning'} dot>{issue?.status ?? 'Open'}</Badge><h2>Owner and next action</h2><p>{issue?.nextAction ?? 'Review the source evidence and assign an owner.'}</p></div><Link className="inline-action" to={`/returns/${jordanReturn.id}`}><ArrowLeft size={17} aria-hidden="true" /> Back to return</Link></div></Placeholder>
}

export function ClientHome() {
  return <Placeholder eyebrow="Jordan Lee · Client home" title="Your 2025 return is moving forward" description="Only client-appropriate status and next actions appear in this mode."><div className="placeholder-summary"><div><Badge tone="info" dot>One item needs you</Badge><h2>Upload your charitable contribution receipt</h2><p>Your CPA needs this document before review can begin. Staff-only details remain private.</p></div><Link className="inline-action" to={`/client/requests/${jordanDocumentRequests[0]?.id ?? 'request-charity-receipt'}`}>View request <Inbox size={17} aria-hidden="true" /></Link></div></Placeholder>
}

export function RequestPage() {
  const { requestId } = useParams()
  const request = jordanDocumentRequests.find((item) => item.id === requestId)
  return <Placeholder eyebrow="Client request placeholder" title={request?.title ?? 'Document request'} description={request?.description ?? 'This request is simulated and does not upload real tax documents.'}><div className="placeholder-summary"><div><Badge tone="warning" dot>{request?.status ?? 'Sent'}</Badge><h2>Client action required</h2><p>Due {request?.dueDate ?? 'soon'} · Upload behavior will be simulated in a later task.</p></div><Button disabled>Upload unavailable in this task</Button></div></Placeholder>
}

export function DocumentPage() {
  const { documentId } = useParams()
  const document = jordanSourceDocuments.find((item) => item.id === documentId)
  return <Placeholder eyebrow="Source document placeholder" title={document?.name ?? 'Source document'} description={document ? `${document.issuer} · ${document.taxYear} · ${document.pageCount} page${document.pageCount === 1 ? '' : 's'}` : 'This deep link is stable even when a document is not in the sample fixture.'}><div className="placeholder-summary"><div><Badge tone="success" dot>{document?.processingState ?? 'Route available'}</Badge><h2>Traceability preview</h2><p>Document regions and linked return values will be shown in a later task.</p></div><FileText size={34} aria-hidden="true" /></div></Placeholder>
}

export function NotFoundPage() {
  const location = useLocation()
  return <Placeholder eyebrow="Navigation" title="We couldn’t find that page" description={`The TaxFlow prototype has no page at ${location.pathname}. Your selected role and workspace are still intact.`}><EmptyState title="Choose a safe place to continue" description="Return to the appropriate home screen or use the role switcher in the header." action={<Link to="/"><Button leadingIcon={<Home size={17} aria-hidden="true" />}>Go to my home</Button></Link>} /></Placeholder>
}
