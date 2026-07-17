import { useEffect, useMemo, useState, type CSSProperties, type KeyboardEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileText,
  Link2,
  SearchCheck,
  TriangleAlert,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  jordanDocumentRegions,
  jordanSourceDocuments,
  jordanTraceabilityLinks,
  jordanTransformationSteps,
} from '../../data'
import type {
  ReturnField,
  SourceDocument,
  SourceDocumentRegion,
  TraceabilityLink,
} from '../../types'
import { Badge, Button, IconButton } from '../../components/ui'

interface TraceabilityPanelProps {
  field: ReturnField
  fields: ReturnField[]
  onClose: () => void
  onSelectField: (fieldId: string) => void
  requestedPage?: number
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

function formatValue(value: ReturnField['value']) {
  if (value === null) return 'Not available'
  return typeof value === 'number' ? currencyFormatter.format(value / 100) : value
}

function documentType(document?: SourceDocument) {
  if (!document) return 'No document'
  if (document.kind === 'w2') return 'Form W-2'
  if (document.kind === '1099INT') return 'Form 1099-INT'
  if (document.kind === '1098') return 'Form 1098'
  return 'Supporting document'
}

function qualityLabel(confidence: number, status: TraceabilityLink['status']) {
  if (status === 'missing') return 'Missing'
  if (status === 'conflict') return 'Conflicting evidence'
  if (confidence < 0.7) return 'Low quality · review required'
  if (confidence < 0.9) return 'Moderate quality'
  return 'High quality'
}

export function TraceabilityPanel({ field, fields, onClose, onSelectField, requestedPage }: TraceabilityPanelProps) {
  const fieldIndex = fields.findIndex((item) => item.id === field.id)
  const fieldTraces = jordanTraceabilityLinks.filter((trace) => field.traceabilityLinkIds.includes(trace.id))
  const sourceTraces = fieldTraces.filter((trace) => trace.sourceDocumentId && trace.sourceRegionId)
  const initialRegion = jordanDocumentRegions.find((region) => region.id === sourceTraces[0]?.sourceRegionId)
  const initialDocument = jordanSourceDocuments.find((document) => document.id === sourceTraces[0]?.sourceDocumentId)
  const [page, setPage] = useState(initialRegion?.page ?? 1)
  const [zoom, setZoom] = useState(100)

  useEffect(() => {
    setPage(initialRegion?.page ?? 1)
    setZoom(100)
  }, [field.id, initialRegion?.page])

  useEffect(() => {
    if (requestedPage && initialDocument && requestedPage <= initialDocument.pageCount) {
      setPage(requestedPage)
    }
  }, [initialDocument, requestedPage])

  const activeDocument = initialDocument
  const activeRegions = useMemo(() => sourceTraces
    .map((trace) => jordanDocumentRegions.find((region) => region.id === trace.sourceRegionId))
    .filter((region): region is SourceDocumentRegion => Boolean(region) && region?.page === page), [page, sourceTraces])
  const primaryTrace = fieldTraces[0]
  const primaryRegion = initialRegion
  const transformations = jordanTransformationSteps.filter((step) => primaryTrace?.transformationStepIds.includes(step.id))
  const isCalculated = field.evidenceState === 'calculated'
  const hasMissingSource = field.evidenceState === 'missingSource'
  const supportingFields = isCalculated
    ? fields.filter((item) => item.id === 'field-wages' || item.id === 'field-interest')
    : []
  const canGoPrevious = fieldIndex > 0
  const canGoNext = fieldIndex >= 0 && fieldIndex < fields.length - 1

  function navigateField(direction: -1 | 1) {
    const nextField = fields[fieldIndex + direction]
    if (nextField) onSelectField(nextField.id)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowLeft' && canGoPrevious) {
      event.preventDefault()
      navigateField(-1)
    }
    if (event.key === 'ArrowRight' && canGoNext) {
      event.preventDefault()
      navigateField(1)
    }
  }

  return (
    <section className="traceability-panel" aria-labelledby="traceability-title" tabIndex={0} onKeyDown={handleKeyDown}>
      <header className="traceability-panel__header">
        <div><p className="eyebrow">Source-to-return trace</p><h2 id="traceability-title">Evidence for {field.label}</h2><p>Simulated evidence only. TaxFlow is not running OCR or reading a live document.</p></div>
        <div className="traceability-panel__controls">
          <Button variant="secondary" size="small" leadingIcon={<ArrowLeft size={15} aria-hidden="true" />} disabled={!canGoPrevious} onClick={() => navigateField(-1)}>Previous field</Button>
          <Button variant="secondary" size="small" disabled={!canGoNext} onClick={() => navigateField(1)}>Next field <ArrowRight size={15} aria-hidden="true" /></Button>
          <IconButton label="Close source evidence" variant="ghost" onClick={onClose}><X size={18} aria-hidden="true" /></IconButton>
        </div>
      </header>

      {hasMissingSource ? (
        <MissingEvidence field={field} />
      ) : (
        <div className="traceability-workbench">
          <div className="document-workspace">
            {activeDocument ? (
              <DocumentPreview document={activeDocument} page={page} zoom={zoom} regions={activeRegions} onPageChange={setPage} onZoomChange={setZoom} />
            ) : (
              <CalculatedSources fields={supportingFields} />
            )}
          </div>
          <EvidenceDetails field={field} document={activeDocument} region={primaryRegion} trace={primaryTrace} transformations={transformations} supportingFields={supportingFields} />
        </div>
      )}
    </section>
  )
}

function DocumentPreview({ document, page, zoom, regions, onPageChange, onZoomChange }: { document: SourceDocument; page: number; zoom: number; regions: SourceDocumentRegion[]; onPageChange: (page: number) => void; onZoomChange: (zoom: number) => void }) {
  return (
    <section className="document-preview" aria-label={`Simulated preview of ${document.name}`}>
      <header className="document-preview__toolbar"><div><strong>{document.name}</strong><span>{documentType(document)} · Simulated preview</span></div><div className="document-preview__tools"><IconButton label="Zoom out document" variant="ghost" disabled={zoom === 90} onClick={() => onZoomChange(Math.max(90, zoom - 10))}><ZoomOut size={17} aria-hidden="true" /></IconButton><span aria-live="polite">{zoom}%</span><IconButton label="Zoom in document" variant="ghost" disabled={zoom === 120} onClick={() => onZoomChange(Math.min(120, zoom + 10))}><ZoomIn size={17} aria-hidden="true" /></IconButton></div></header>
      <div className="document-preview__viewport">
        <div className="tax-document" style={{ width: `${zoom}%` }}>
          <TaxDocumentContent document={document} page={page} />
          {regions.map((region) => <div key={region.id} className="source-highlight" style={{ '--region-x': `${region.boundingBox.x * 100}%`, '--region-y': `${region.boundingBox.y * 100}%`, '--region-width': `${region.boundingBox.width * 100}%`, '--region-height': `${region.boundingBox.height * 100}%` } as CSSProperties}><span>{region.label}</span></div>)}
        </div>
      </div>
      <footer className="document-preview__pager"><Button variant="ghost" size="small" leadingIcon={<ChevronLeft size={15} aria-hidden="true" />} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous page</Button><span>Page {page} of {document.pageCount}</span><Button variant="ghost" size="small" disabled={page >= document.pageCount} onClick={() => onPageChange(page + 1)}>Next page <ChevronRight size={15} aria-hidden="true" /></Button></footer>
    </section>
  )
}

function TaxDocumentContent({ document, page }: { document: SourceDocument; page: number }) {
  const isW2 = document.kind === 'w2'
  const isInterest = document.kind === '1099INT'
  return <div className="tax-document__content"><div className="tax-document__masthead"><span>2025</span><strong>{documentType(document)}</strong><small>Copy B · Simulated tax statement</small></div><div className="tax-document__issuer"><span>Issuer</span><strong>{document.issuer}</strong><p>100 Fictional Plaza · Example City, US</p></div>{page === 1 ? <div className="tax-document__grid"><div><small>RECIPIENT’S NAME</small><strong>Jordan Lee</strong></div><div><small>RECIPIENT ID</small><strong>•••-••-2048</strong></div><div><small>{isW2 ? 'BOX 1 · WAGES' : isInterest ? 'BOX 1 · INTEREST INCOME' : 'BOX 1 · MORTGAGE INTEREST'}</small><strong>{isW2 ? '$86,420.00' : isInterest ? '$1,248.00' : '$9,760.00'}</strong></div><div><small>{isW2 ? 'BOX 2 · FEDERAL TAX WITHHELD' : 'ACCOUNT NUMBER'}</small><strong>{isW2 ? '$12,884.00' : 'FCB-2048'}</strong></div><div className="tax-document__wide"><small>STATEMENT INFORMATION</small><p>This is fictional demonstration content and is not a tax form.</p></div></div> : <div className="tax-document__summary"><small>SUPPLEMENTAL SUMMARY · PAGE 2</small><h4>Interest income summary</h4><div><span>Interest income candidate</span><strong>$1,284.00</strong></div><p>Possible corrected-statement value. Human review required.</p></div>}<div className="tax-document__footer">SIMULATED · NOT FOR FILING · NO LIVE OCR</div></div>
}

function EvidenceDetails({ field, document, region, trace, transformations, supportingFields }: { field: ReturnField; document?: SourceDocument; region?: SourceDocumentRegion; trace?: TraceabilityLink; transformations: typeof jordanTransformationSteps; supportingFields: ReturnField[] }) {
  const extractedValue = trace ? formatValue(trace.extractedValue) : formatValue(field.value)
  const transformationLabel = transformations[0]?.label ?? (field.evidenceState === 'calculated' ? 'Combine linked return inputs' : 'Direct copy · no calculation')
  const reviewerNote = field.lockReason ?? field.notes ?? (field.verifiedById ? 'Verified by Maya Chen against the selected source.' : 'No reviewer note recorded.')
  return <aside className="evidence-details" aria-label={`Traceability details for ${field.label}`}><div className="evidence-details__heading"><div><p className="eyebrow">Evidence record</p><h3>{field.label}</h3><strong>{formatValue(field.value)}</strong></div><Badge tone={trace?.status === 'conflict' ? 'danger' : trace?.status === 'verified' ? 'success' : 'warning'} dot>{trace?.status ?? 'Calculated'}</Badge></div>{trace?.status === 'conflict' && <div className="evidence-warning"><TriangleAlert size={17} aria-hidden="true" /><div><strong>Conflicting source candidates</strong><p>Page 1 shows $1,248 while page 2 may show $1,284. Confirm the intended value.</p></div></div>}<dl className="evidence-facts"><div><dt>Source document</dt><dd>{document?.name ?? (supportingFields.length ? 'Multiple linked return fields' : 'No document')}</dd></div><div><dt>Document type</dt><dd>{documentType(document)}</dd></div><div><dt>Document page</dt><dd>{region ? `Page ${region.page}` : 'Multiple sources'}</dd></div><div><dt>Exact source</dt><dd>{region?.label ?? supportingFields.map((item) => item.label).join(' + ')}</dd></div><div><dt>Original extracted value</dt><dd>{extractedValue}</dd></div><div><dt>Extraction confidence</dt><dd>{trace ? `${Math.round(trace.confidence * 100)}%` : 'Not applicable to calculation'}</dd></div><div><dt>Transformation</dt><dd>{transformationLabel}</dd></div><div><dt>Destination field</dt><dd>{field.formReference} · {field.label}</dd></div><div><dt>Verification state</dt><dd>{trace?.status ?? 'Approval required'}</dd></div><div><dt>Evidence quality</dt><dd>{trace ? qualityLabel(trace.confidence, trace.status) : 'Depends on linked inputs'}</dd></div></dl><div className="reviewer-note"><SearchCheck size={17} aria-hidden="true" /><div><strong>Reviewer note</strong><p>{reviewerNote}</p></div></div><TracePath field={field} document={document} region={region} trace={trace} transformation={transformationLabel} supportingFields={supportingFields} /></aside>
}

function TracePath({ field, document, region, trace, transformation, supportingFields }: { field: ReturnField; document?: SourceDocument; region?: SourceDocumentRegion; trace?: TraceabilityLink; transformation: string; supportingFields: ReturnField[] }) {
  const sourceName = document?.name ?? (supportingFields.length ? 'W-2 + 1099-INT inputs' : 'No source')
  return <div className="trace-path" aria-label="Source to return field path"><PathStep icon={<FileText />} label="Source document" value={sourceName} /><ArrowRight aria-hidden="true" /><PathStep icon={<Link2 />} label="Source box" value={region?.label ?? supportingFields.map((item) => item.formReference).join(' + ')} /><ArrowRight aria-hidden="true" /><PathStep icon={<SearchCheck />} label="Extracted value" value={trace ? formatValue(trace.extractedValue) : supportingFields.map((item) => formatValue(item.value)).join(' + ')} /><ArrowRight aria-hidden="true" /><PathStep icon={<Calculator />} label="Transformation" value={transformation} /><ArrowRight aria-hidden="true" /><PathStep icon={<CheckCircle2 />} label="Return field" value={`${field.formReference} · ${formatValue(field.value)}`} /></div>
}

function PathStep({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="trace-path__step"><span aria-hidden="true">{icon}</span><small>{label}</small><strong>{value}</strong></div>
}

function CalculatedSources({ fields }: { fields: ReturnField[] }) {
  return <section className="calculated-sources" aria-label="Calculated value input sources"><div className="calculated-sources__icon"><Calculator size={26} aria-hidden="true" /></div><p className="eyebrow">Calculated field · Simulated</p><h3>Multiple verified inputs</h3><p>Adjusted gross income combines the current wages and taxable-interest values. This is a fixed demonstration, not a live tax calculation.</p><div>{fields.map((field) => <article key={field.id}><span>{field.label}</span><strong>{formatValue(field.value)}</strong><small>{field.formReference}</small></article>)}</div></section>
}

function MissingEvidence({ field }: { field: ReturnField }) {
  const requiresDocument = field.id === 'field-charity'
  return <section className="missing-evidence"><div className="missing-evidence__icon"><FilePlus2 size={26} aria-hidden="true" /></div><p className="eyebrow">Recovery required</p><h3>No source document supports {field.label}</h3><p>{requiresDocument ? 'The current value is client-provided. TaxFlow cannot show a source box, extraction, or confidence until supporting evidence is attached.' : 'This client-provided value does not normally require a tax document. Confirm that policy before treating the evidence gap as resolved.'}</p><div>{requiresDocument && <Link to="/client/requests/request-charity-receipt"><Button leadingIcon={<FilePlus2 size={16} aria-hidden="true" />}>Open document request</Button></Link>}<Button variant="secondary" disabled aria-describedby="missing-source-action-help">{requiresDocument ? 'Mark as not required' : 'Confirm no source required'}</Button></div><small id="missing-source-action-help">This approval action is unavailable in the prototype. No upload or OCR will run.</small></section>
}
