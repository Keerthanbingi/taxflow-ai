import { FileText, Home } from 'lucide-react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { jordanReturn, jordanSourceDocuments } from '../../data'
import { Badge, Button, Card, EmptyState } from '../../components/ui'
import { useRole } from '../../app/role-context'

function Placeholder({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="placeholder-page">
      <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="placeholder-page__intro">{description}</p>
      <Card>{children ?? <EmptyState title="Detailed workspace coming next" description="This route is intentionally available for safe navigation, but its full workflow is outside Day 1 Task 4." />}</Card>
    </div>
  )
}

export function DocumentPage() {
  const { documentId } = useParams()
  const [params] = useSearchParams()
  const { activeRole } = useRole()
  const document = jordanSourceDocuments.find((item) => item.id === documentId)
  const fieldId = params.get('field') ?? (documentId === 'doc-w2-acme' ? 'field-wages' : 'field-interest')
  const returnUrl = activeRole.kind === 'client' ? '/client/home' : `/returns/${jordanReturn.id}?field=${encodeURIComponent(fieldId)}`
  return <Placeholder eyebrow="Source document" title={document?.name ?? 'Source document'} description={document ? `${document.issuer} · ${document.taxYear} · ${document.pageCount} page${document.pageCount === 1 ? '' : 's'}` : 'This document is not in the sample fixture.'}><div className="placeholder-summary"><div><Badge tone={document?.processingState === 'needsReview' ? 'warning' : document ? 'success' : 'warning'} dot>{document?.processingState ?? 'Not available'}</Badge><h2>Connected return context</h2><p>{document ? 'This fictional document supports Jordan Lee’s 2025 return.' : 'Choose a document from the return workspace to preserve its source context.'}</p></div><Link className="inline-action" to={returnUrl}><FileText size={17} aria-hidden="true" /> {activeRole.kind === 'client' ? 'Back to return home' : 'Return to Review'}</Link></div></Placeholder>
}

export function NotFoundPage() {
  const location = useLocation()
  return <Placeholder eyebrow="Navigation" title="We couldn’t find that page" description={`The TaxFlow prototype has no page at ${location.pathname}. Your selected role and workspace are still intact.`}><EmptyState title="Choose a safe place to continue" description="Return to the appropriate home screen or use the role switcher in the header." action={<Link to="/"><Button leadingIcon={<Home size={17} aria-hidden="true" />}>Go to my home</Button></Link>} /></Placeholder>
}
