import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  ChevronRight,
  FileSearch,
  LockKeyhole,
  MessageSquareText,
  ShieldAlert,
  UserRoundCheck,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  jordanDocumentRegions,
  jordanAIInsights,
  jordanReturn,
  jordanReturnFields,
  jordanReturnSections,
  jordanReturnTimeline,
  jordanTraceabilityLinks,
  users,
} from '../../data'
import type { AIInsight, ReturnField, ReturnSection } from '../../types'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FieldStateBadge,
  LoadingState,
  SearchInput,
} from '../../components/ui'
import './return-review.css'
import { TraceabilityPanel } from './TraceabilityPanel'
import { AIRecommendationPanel } from './AIRecommendationPanel'
import type { AIChangeRequest, AIUndoSnapshot, SessionAuditRecord } from './aiSimulation'
import { ReturnStatusTimeline } from '../status/ReturnStatusTimeline'

type ReviewFilter =
  | 'all'
  | 'needsReview'
  | 'aiGenerated'
  | 'lowConfidence'
  | 'verified'
  | 'missingSource'
  | 'locked'
type ViewMode = 'summary' | 'detail'

const filterOptions: Array<{ value: ReviewFilter; label: string }> = [
  { value: 'all', label: 'All fields' },
  { value: 'needsReview', label: 'Needs review' },
  { value: 'aiGenerated', label: 'AI-generated' },
  { value: 'lowConfidence', label: 'Low confidence' },
  { value: 'verified', label: 'Verified' },
  { value: 'missingSource', label: 'Missing source' },
  { value: 'locked', label: 'Locked' },
]

const formatCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

function displayValue(field: ReturnField) {
  if (field.value === null) return 'Not entered'
  if (field.format === 'currency' && typeof field.value === 'number') {
    return formatCurrency.format(field.value / 100)
  }
  return String(field.value)
}

function fieldConfidence(field: ReturnField) {
  const traceIds = new Set(field.traceabilityLinkIds)
  const confidences = jordanTraceabilityLinks
    .filter((link) => traceIds.has(link.id) && link.sourceRegionId)
    .map((link) => link.confidence)
  return confidences.length ? Math.min(...confidences) : null
}

function matchesFilter(field: ReturnField, filter: ReviewFilter) {
  if (filter === 'all') return true
  if (filter === 'needsReview') {
    return field.affordance === 'aiGenerated'
      || field.affordance === 'approvalRequired'
      || field.evidenceState === 'missingSource'
      || field.evidenceState === 'conflictingSources'
  }
  if (filter === 'aiGenerated') return field.affordance === 'aiGenerated'
  if (filter === 'lowConfidence') return (fieldConfidence(field) ?? 1) < 0.7
  if (filter === 'verified') return field.affordance === 'verified'
  if (filter === 'missingSource') return field.evidenceState === 'missingSource'
  return field.affordance === 'locked'
}

function affordanceExplanation(field: ReturnField) {
  if (field.affordance === 'locked') return field.lockReason ?? 'This field is locked by workflow policy.'
  if (field.affordance === 'readOnly') return field.notes ?? 'This value is controlled by its verified source document.'
  if (field.affordance === 'verified') return 'Verified values remain unchanged unless verification is reopened.'
  if (field.affordance === 'approvalRequired') return 'A reviewer must approve this simulated calculated value.'
  if (field.affordance === 'aiGenerated') return 'AI-generated values require human review before approval.'
  return 'This value can be edited in a later prototype interaction.'
}

export function ReturnReviewWorkspace() {
  const { returnId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('detail')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<ReviewFilter>('all')
  const [sectionId, setSectionId] = useState<string>('all')
  const [fields, setFields] = useState<ReturnField[]>(() => jordanReturnFields.map((field) => ({ ...field })))
  const [insightStatuses, setInsightStatuses] = useState<Record<string, AIInsight['status']>>(() => Object.fromEntries(jordanAIInsights.map((insight) => [insight.id, insight.status])))
  const [sessionAudits, setSessionAudits] = useState<SessionAuditRecord[]>([])
  const [lastUndo, setLastUndo] = useState<AIUndoSnapshot | null>(null)
  const initialFieldId = searchParams.get('field')
  const [selectedFieldId, setSelectedFieldId] = useState(
    jordanReturnFields.some((field) => field.id === initialFieldId)
      ? initialFieldId ?? ''
      : jordanReturnFields[0]?.id ?? '',
  )
  const [evidenceOpen, setEvidenceOpen] = useState(true)
  const [evidencePage, setEvidencePage] = useState<number | undefined>()
  const previewState = searchParams.get('state')

  useEffect(() => {
    if (previewState === 'loading') return
    const timer = window.setTimeout(() => setIsLoading(false), 300)
    return () => window.clearTimeout(timer)
  }, [previewState])

  const visibleFields = useMemo(() => {
    if (previewState === 'empty-section') return []
    const query = search.trim().toLowerCase()
    return fields.filter((field) => {
      const inSection = sectionId === 'all' || field.sectionId === sectionId
      const matchesSearch = !query || `${field.label} ${field.formReference} ${displayValue(field)}`.toLowerCase().includes(query)
      return inSection && matchesSearch && matchesFilter(field, filter)
    })
  }, [fields, filter, previewState, search, sectionId])

  const selectField = useCallback((fieldId: string) => {
    setSelectedFieldId(fieldId)
    setEvidencePage(undefined)
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('field', fieldId)
    setSearchParams(nextParams, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    const fieldId = searchParams.get('field')
    if (fieldId && jordanReturnFields.some((field) => field.id === fieldId)) {
      setSelectedFieldId(fieldId)
    }
  }, [searchParams])

  useEffect(() => {
    if (visibleFields.length && !visibleFields.some((field) => field.id === selectedFieldId)) {
      selectField(visibleFields[0]?.id ?? '')
    }
  }, [selectField, selectedFieldId, visibleFields])

  if (returnId !== jordanReturn.id) {
    return <ReturnNotFound returnId={returnId} />
  }

  if (isLoading || previewState === 'loading') {
    return <div className="return-state"><LoadingState label="Loading Jordan Lee’s return workspace…" /></div>
  }

  const selectedMutableField = fields.find((field) => field.id === selectedFieldId) ?? visibleFields[0]
  const selectedInsight = jordanAIInsights.find((insight) => insight.subjectType === 'field' && insight.subjectId === selectedMutableField?.id)

  function addSessionAudit(record: Omit<SessionAuditRecord, 'id' | 'occurredAt' | 'actorName'>) {
    setSessionAudits((current) => [{ ...record, id: `session-audit-${current.length + 1}`, occurredAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), actorName: users.maya.name }, ...current])
  }

  function applyAIChange(request: AIChangeRequest) {
    const currentField = fields.find((field) => field.id === request.fieldId)
    const insightStatus = insightStatuses[request.insightId] ?? 'pending'
    if (!currentField) return
    setLastUndo({ fieldId: currentField.id, value: currentField.value, affordance: currentField.affordance, insightId: request.insightId, insightStatus, actionLabel: request.action })
    if (request.action === 'accept') {
      setFields((current) => current.map((field) => field.id === request.fieldId ? { ...field, affordance: 'verified' } : field))
      setInsightStatuses((current) => ({ ...current, [request.insightId]: 'accepted' }))
      addSessionAudit({ action: 'accepted', insightId: request.insightId, fieldId: request.fieldId, detail: `Accepted ${displayValue(currentField)} and marked ${currentField.label} verified.` })
    } else if (request.action === 'correct' && request.replacementValue !== undefined) {
      setFields((current) => current.map((field) => field.id === request.fieldId ? { ...field, value: request.replacementValue ?? field.value, affordance: 'approvalRequired' } : field))
      setInsightStatuses((current) => ({ ...current, [request.insightId]: 'edited' }))
      addSessionAudit({ action: 'corrected', insightId: request.insightId, fieldId: request.fieldId, detail: `Changed ${currentField.label} from ${displayValue(currentField)} to ${formatCurrency.format(request.replacementValue / 100)}; reviewer approval required.`, reason: request.reason })
    } else if (request.action === 'dismiss') {
      setInsightStatuses((current) => ({ ...current, [request.insightId]: 'rejected' }))
      addSessionAudit({ action: 'dismissed', insightId: request.insightId, fieldId: request.fieldId, detail: `Dismissed the recommendation for ${currentField.label}; no tax value changed.`, reason: request.reason, canReopen: true })
    }
  }

  function undoLastAIChange() {
    if (!lastUndo) return
    setFields((current) => current.map((field) => field.id === lastUndo.fieldId ? { ...field, value: lastUndo.value, affordance: lastUndo.affordance } : field))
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

  return (
    <div className="return-review-page">
      <Link className="return-back-link" to="/cpa/dashboard"><ArrowLeft size={16} aria-hidden="true" /> Back to Work Queue</Link>
      <ReturnHeader />
      <ReturnStatusTimeline stages={jordanReturnTimeline} audience="staff" compact />

      <div className="return-view-controls" aria-label="Return display mode">
        <button className={viewMode === 'summary' ? 'return-mode return-mode--active' : 'return-mode'} type="button" aria-pressed={viewMode === 'summary'} onClick={() => setViewMode('summary')}>Summary</button>
        <button className={viewMode === 'detail' ? 'return-mode return-mode--active' : 'return-mode'} type="button" aria-pressed={viewMode === 'detail'} onClick={() => setViewMode('detail')}>Field detail</button>
      </div>

      {viewMode === 'summary' ? (
        <ReturnSummary fields={fields} onOpenSection={(id) => { setSectionId(id); setViewMode('detail') }} />
      ) : (
        <>
          <section className="return-toolbar" aria-label="Return field controls">
            <SearchInput label="Search return fields" placeholder="Field name, form line, or value" value={search} onValueChange={setSearch} />
            <div className="return-filters" role="group" aria-label="Filter return fields">
              {filterOptions.map((option) => (
                <button key={option.value} type="button" className={filter === option.value ? 'return-filter return-filter--active' : 'return-filter'} aria-pressed={filter === option.value} onClick={() => setFilter(option.value)}>{option.label}</button>
              ))}
            </div>
          </section>

          <nav className="return-section-nav" aria-label="Return sections">
            <button type="button" className={sectionId === 'all' ? 'return-section-link return-section-link--active' : 'return-section-link'} aria-current={sectionId === 'all' ? 'page' : undefined} onClick={() => setSectionId('all')}><span>All sections</span><strong>{fields.length}</strong></button>
            {jordanReturnSections.map((section) => (
              <button key={section.id} type="button" className={sectionId === section.id ? 'return-section-link return-section-link--active' : 'return-section-link'} aria-current={sectionId === section.id ? 'page' : undefined} onClick={() => setSectionId(section.id)}><span>{section.title}</span><strong>{section.fieldIds.length}</strong></button>
            ))}
          </nav>

          {visibleFields.length === 0 ? (
            <Card className="return-empty-card"><EmptyState title={previewState === 'empty-section' ? 'This section has no fields yet' : 'No fields match this view'} description={previewState === 'empty-section' ? 'Fields added to this simulated section will appear here.' : 'Try another section, filter, or search term.'} action={<Button variant="secondary" onClick={() => { setSearch(''); setFilter('all'); setSectionId('all') }}>Show all fields</Button>} /></Card>
          ) : (
            <div className="return-review-layout">
              <section className="return-field-list" aria-label="Return fields">
                {jordanReturnSections.map((section) => {
                  const fields = visibleFields.filter((field) => field.sectionId === section.id)
                  if (!fields.length) return null
                  return <FieldGroup key={section.id} section={section} fields={fields} selectedFieldId={selectedMutableField?.id} onSelect={(fieldId) => { selectField(fieldId); setEvidenceOpen(true) }} />
                })}
              </section>
              {selectedMutableField && <SelectedFieldPanel field={selectedMutableField} evidenceOpen={evidenceOpen} onToggleEvidence={() => setEvidenceOpen((open) => !open)} />}
            </div>
          )}
          {selectedMutableField && evidenceOpen && (
            <TraceabilityPanel
              field={selectedMutableField}
              fields={fields}
              onClose={() => setEvidenceOpen(false)}
              onSelectField={(fieldId) => selectField(fieldId)}
              requestedPage={evidencePage}
            />
          )}
          {selectedMutableField && selectedInsight && (
            <AIRecommendationPanel
              field={selectedMutableField}
              insight={selectedInsight}
              status={insightStatuses[selectedInsight.id] ?? selectedInsight.status}
              auditRecords={sessionAudits}
              canUndo={Boolean(lastUndo)}
              onCommit={applyAIChange}
              onUndo={undoLastAIChange}
              onReopen={reopenInsight}
              onOpenEvidence={(page) => { setEvidencePage(page); setEvidenceOpen(true) }}
            />
          )}
        </>
      )}
    </div>
  )
}

function ReturnHeader() {
  return (
    <header className="return-header">
      <div className="return-header__identity"><p className="eyebrow">Individual return · Tax year {jordanReturn.taxYear}</p><h1>{users.jordan.name}</h1><div className="return-header__badges"><Badge tone="brand" dot>{jordanReturn.statusLabel}</Badge><Badge tone="warning" dot>{jordanReturn.urgency} urgency</Badge></div></div>
      <dl className="return-metadata">
        <div><dt>Current owner</dt><dd><UserRoundCheck size={15} aria-hidden="true" />{users.maya.name}</dd></div>
        <div><dt>Reviewer</dt><dd>{users.alex.name}</dd></div>
        <div><dt>Due date</dt><dd><CalendarDays size={15} aria-hidden="true" />Mar 20, 2026</dd></div>
      </dl>
      <div className="return-action-callout"><span><ShieldAlert size={17} aria-hidden="true" /> Current blocker</span><strong>{jordanReturn.blockerSummary}</strong><p><b>Next:</b> {jordanReturn.nextAction}</p></div>
    </header>
  )
}

function ReturnSummary({ fields, onOpenSection }: { fields: ReturnField[]; onOpenSection: (id: string) => void }) {
  return (
    <section className="return-summary" aria-labelledby="summary-heading">
      <div><p className="eyebrow">Review overview</p><h2 id="summary-heading">Three sections, two blocking evidence issues</h2><p>Start with Income to resolve the conflicting interest candidates, then return to the calculated summary.</p></div>
      <div className="return-summary-grid">
        {jordanReturnSections.map((section) => {
          const sectionFields = fields.filter((field) => field.sectionId === section.id)
          const needsReview = sectionFields.filter((field) => matchesFilter(field, 'needsReview')).length
          return <Card key={section.id} title={section.title} description={section.formReference} action={<Badge tone={section.status === 'needsReview' ? 'warning' : 'info'} dot>{section.status === 'needsReview' ? 'Needs review' : 'In progress'}</Badge>}><div className="summary-section-body"><dl><div><dt>Fields</dt><dd>{sectionFields.length}</dd></div><div><dt>Need attention</dt><dd>{needsReview}</dd></div></dl><Button variant="secondary" size="small" onClick={() => onOpenSection(section.id)}>Review section <ChevronRight size={15} aria-hidden="true" /></Button></div></Card>
        })}
      </div>
    </section>
  )
}

function FieldGroup({ section, fields, selectedFieldId, onSelect }: { section: ReturnSection; fields: ReturnField[]; selectedFieldId?: string; onSelect: (id: string) => void }) {
  return (
    <section className="field-group" aria-labelledby={`${section.id}-heading`}>
      <header><div><h2 id={`${section.id}-heading`}>{section.title}</h2><p>{section.formReference}</p></div><Badge tone={section.status === 'needsReview' ? 'warning' : 'info'}>{section.status === 'needsReview' ? 'Needs review' : 'In progress'}</Badge></header>
      <div className="field-group__rows">
        {fields.map((field) => {
          const confidence = fieldConfidence(field)
          return <button key={field.id} type="button" className={selectedFieldId === field.id ? 'return-field-row return-field-row--selected' : 'return-field-row'} aria-pressed={selectedFieldId === field.id} onClick={() => onSelect(field.id)}><span className="return-field-row__main"><strong>{field.label}</strong><small>{field.formReference}</small></span><span className="return-field-row__value">{displayValue(field)}</span><span className="return-field-row__states"><FieldStateBadge state={field.affordance} />{confidence !== null && confidence < 0.7 && <Badge tone="danger" dot>Low confidence</Badge>}{field.evidenceState === 'missingSource' && <Badge tone="warning" dot>Missing source</Badge>}</span><ChevronRight size={18} aria-hidden="true" /></button>
        })}
      </div>
    </section>
  )
}

function SelectedFieldPanel({ field, evidenceOpen, onToggleEvidence }: { field: ReturnField; evidenceOpen: boolean; onToggleEvidence: () => void }) {
  const confidence = fieldConfidence(field)
  const trace = jordanTraceabilityLinks.find((link) => field.traceabilityLinkIds.includes(link.id))
  const region = jordanDocumentRegions.find((item) => item.id === trace?.sourceRegionId)
  return (
    <aside className="selected-field-panel" aria-labelledby="selected-field-title">
      <header><p className="eyebrow">Selected field</p><h2 id="selected-field-title">{field.label}</h2><p>{field.formReference}</p></header>
      <div className="selected-field-value"><span>Current value</span><strong>{displayValue(field)}</strong><FieldStateBadge state={field.affordance} /></div>
      <div className="field-rule"><LockKeyhole size={17} aria-hidden="true" /><div><strong>Field behavior</strong><p>{affordanceExplanation(field)}</p></div></div>
      <section className="evidence-launcher"><div className="evidence-launcher__heading"><span className="review-placeholder__icon" aria-hidden="true"><FileSearch /></span><div><h3>Source evidence</h3><p>{region ? `${region.label} · Page ${region.page}` : field.evidenceState === 'missingSource' ? 'No supporting source is linked.' : 'Multiple inputs support this value.'}</p></div></div>{confidence !== null && <span>{Math.round(confidence * 100)}% confidence · {confidence < 0.7 ? 'Human review required' : 'Source appears reliable'}</span>}<Button variant="secondary" size="small" onClick={onToggleEvidence}>{evidenceOpen ? 'Close evidence' : 'Open evidence'}</Button></section>
      <PlaceholderPanel icon={<Bot />} title="AI recommendation" tone="ai"><p>{field.affordance === 'aiGenerated' ? 'Compare both candidate values before approving this extraction.' : 'No active AI recommendation for this field.'}</p><span>{field.affordance === 'aiGenerated' ? 'Review the recommendation and its evidence below.' : 'Recommendations appear only when a field needs AI-assisted review.'}</span></PlaceholderPanel>
      <section className="review-placeholder review-placeholder--communication"><div className="review-placeholder__icon" aria-hidden="true"><MessageSquareText /></div><div><h3>Contextual communication</h3><p>One blocking issue connects this field, its source document, the AI recommendation, and Jordan’s clarification request.</p><Link className="inline-action" to={`/returns/${jordanReturn.id}/issues/issue-interest-conflict?field=${field.id}`}>Open issue and messages <ChevronRight size={15} aria-hidden="true" /></Link></div></section>
    </aside>
  )
}

function PlaceholderPanel({ icon, title, tone, children }: { icon: ReactNode; title: string; tone: string; children: ReactNode }) {
  return <section className={`review-placeholder review-placeholder--${tone}`}><div className="review-placeholder__icon" aria-hidden="true">{icon}</div><div><h3>{title}</h3>{children}</div></section>
}

function ReturnNotFound({ returnId }: { returnId?: string }) {
  return <div className="return-state"><EmptyState headingLevel={1} title="Return not found" description={`No detailed review workspace is available for ${returnId ?? 'this return'}. Jordan Lee’s 2025 return is the current demonstration record.`} action={<Link to="/cpa/dashboard"><Button leadingIcon={<ArrowLeft size={16} aria-hidden="true" />}>Back to Work Queue</Button></Link>} /></div>
}
