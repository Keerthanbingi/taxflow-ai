import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarClock, RotateCcw, Sparkles, TriangleAlert, UserCheck } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { jordanReturn, jordanReturnTimeline, mockReturnPortfolio, users } from '../../data'
import type { GeneratedReturnRecord } from '../../data'
import type { ReturnStatus, Urgency } from '../../types'
import { calculatePriority } from '../../utils'
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, SearchInput, SelectField } from '../../components/ui'
import { ReturnStatusTimeline } from '../status/ReturnStatusTimeline'
import './dashboard.css'

type SortKey = 'priority' | 'dueDate' | 'client' | 'activity'
type DashboardRecord = GeneratedReturnRecord & { lastActivity: string }

const AS_OF_DATE = '2026-03-10'
const jordanRecord: DashboardRecord = {
  client: users.jordan,
  taxReturn: jordanReturn,
  prioritySignals: {
    returnId: jordanReturn.id,
    asOfDate: AS_OF_DATE,
    dueDate: jordanReturn.dueDate,
    filingDeadline: jordanReturn.filingDeadline,
    blockedByClient: Boolean(jordanReturn.blockerSummary),
    highRiskAIWarning: jordanReturn.aiRisk === 'high',
    missingOwner: !jordanReturn.ownerId,
    reviewerWaiting: true,
    clientResponseReceived: true,
  },
  priority: calculatePriority({
    returnId: jordanReturn.id,
    asOfDate: AS_OF_DATE,
    dueDate: jordanReturn.dueDate,
    filingDeadline: jordanReturn.filingDeadline,
    blockedByClient: Boolean(jordanReturn.blockerSummary),
    highRiskAIWarning: jordanReturn.aiRisk === 'high',
    missingOwner: !jordanReturn.ownerId,
    reviewerWaiting: true,
    clientResponseReceived: true,
  }),
  lastActivity: '2026-03-10T15:30:00Z',
}

const portfolio: DashboardRecord[] = [
  jordanRecord,
  ...mockReturnPortfolio.map((record, index) => ({
    ...record,
    lastActivity: new Date(Date.parse(`${AS_OF_DATE}T12:00:00Z`) - (index % 18) * 3_600_000).toISOString(),
  })),
]

const ownerNames: Record<string, string> = {
  [users.maya.id]: users.maya.name,
  [users.alex.id]: users.alex.name,
  [users.taylor.id]: users.taylor.name,
}

const defaultFilters = { owner: 'all', status: 'all', urgency: 'all', blocker: 'all', due: 'all', risk: 'all' }

function daysUntil(date: string) {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${AS_OF_DATE}T00:00:00Z`)) / 86_400_000)
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}

function toneForPriority(level: string) {
  if (level === 'critical') return 'danger' as const
  if (level === 'high') return 'warning' as const
  if (level === 'normal') return 'info' as const
  return 'neutral' as const
}

export function CpaDashboard() {
  const [params, setParams] = useSearchParams()
  const [isLoading, setIsLoading] = useState(true)
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [filters, setFilters] = useState(defaultFilters)
  const [sort, setSort] = useState<SortKey>('priority')
  const previewState = params.get('state')

  useEffect(() => {
    if (previewState === 'loading') return
    const timer = window.setTimeout(() => setIsLoading(false), 350)
    return () => window.clearTimeout(timer)
  }, [previewState])

  const counts = useMemo(() => ({
    action: portfolio.filter(({ taxReturn }) => taxReturn.ownerId === users.maya.id && taxReturn.status !== 'complete').length,
    waiting: portfolio.filter(({ taxReturn }) => taxReturn.status === 'waitingOnClient').length,
    review: portfolio.filter(({ taxReturn }) => taxReturn.reviewState === 'ready' || taxReturn.status === 'review').length,
    risk: portfolio.filter(({ taxReturn, priority }) => taxReturn.aiRisk === 'high' || priority.level === 'critical').length,
  }), [])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const records = portfolio.filter(({ client, taxReturn }) => {
      const owner = taxReturn.ownerId ? ownerNames[taxReturn.ownerId] ?? 'Unknown owner' : 'Unassigned'
      const searchable = `${client.name} ${taxReturn.title} ${taxReturn.id} ${owner} ${taxReturn.statusLabel}`.toLowerCase()
      const dueDays = daysUntil(taxReturn.dueDate)
      return (!normalized || searchable.includes(normalized))
        && (filters.owner === 'all' || (filters.owner === 'unassigned' ? !taxReturn.ownerId : taxReturn.ownerId === filters.owner))
        && (filters.status === 'all' || taxReturn.status === filters.status)
        && (filters.urgency === 'all' || taxReturn.urgency === filters.urgency)
        && (filters.blocker === 'all' || (filters.blocker === 'blocked') === Boolean(taxReturn.blockerSummary))
        && (filters.due === 'all' || (filters.due === 'overdue' ? dueDays < 0 : filters.due === 'week' ? dueDays >= 0 && dueDays <= 7 : dueDays >= 0 && dueDays <= 30))
        && (filters.risk === 'all' || taxReturn.aiRisk === filters.risk)
    })
    return records.sort((a, b) => {
      if (sort === 'dueDate') return a.taxReturn.dueDate.localeCompare(b.taxReturn.dueDate)
      if (sort === 'client') return a.client.name.localeCompare(b.client.name)
      if (sort === 'activity') return b.lastActivity.localeCompare(a.lastActivity)
      if (a.taxReturn.id === jordanReturn.id) return -1
      if (b.taxReturn.id === jordanReturn.id) return 1
      return b.priority.score - a.priority.score || a.taxReturn.dueDate.localeCompare(b.taxReturn.dueDate)
    })
  }, [filters, query, sort])

  const resetFilters = () => { setQuery(''); setFilters(defaultFilters); setSort('priority'); setParams({}) }
  const hasFilters = query.trim() || Object.values(filters).some((value) => value !== 'all')
  const setFilter = (key: keyof typeof filters, value: string) => setFilters((current) => ({ ...current, [key]: value }))

  return (
    <div className="dashboard-page">
      <header className="dashboard-heading">
        <div><p className="eyebrow">Tuesday, March 10 · 2025 filing season</p><h1>What should I work on right now?</h1><p>Priority combines deadlines, blockers, ownership, client responses, review state, and AI risk.</p></div>
        <Button variant="secondary" leadingIcon={<TriangleAlert size={17} aria-hidden="true" />} onClick={() => setParams({ state: 'error' })}>Simulate error</Button>
      </header>

      <section className="metric-grid" aria-label="Work queue summary">
        <Metric label="Needs my action" value={counts.action} icon={<UserCheck />} detail="Owned by Maya" />
        <Metric label="Waiting on client" value={counts.waiting} icon={<CalendarClock />} detail="Client is next" />
        <Metric label="Ready for review" value={counts.review} icon={<ArrowRight />} detail="Reviewer can act" />
        <Metric label="At risk" value={counts.risk} icon={<TriangleAlert />} detail="Deadline or AI risk" />
      </section>

      <section className="demo-return" aria-labelledby="demo-return-title">
        <div><Badge tone="ai" dot>Featured demonstration return</Badge><h2 id="demo-return-title">Jordan Lee · 2025 Individual Return</h2><p>Blocked on Jordan’s bank-statement clarification. Jordan acts next; Maya reviews the response afterward.</p></div>
        <div className="demo-return__action"><span>Priority {jordanRecord.priority.score}/100</span><Link className="inline-action" to={`/returns/${jordanReturn.id}/issues/issue-interest-conflict?field=field-interest`}>Open blocking issue <ArrowRight size={17} aria-hidden="true" /></Link></div>
      </section>
      <ReturnStatusTimeline stages={jordanReturnTimeline} audience="staff" compact />

      <Card className="queue-card">
        <div className="queue-header"><div><p className="eyebrow">Recommended sequence</p><h2>Work Next</h2><p>{filtered.length} matching returns from {portfolio.length} simulated records.</p></div><Button variant="ghost" size="small" leadingIcon={<RotateCcw size={16} aria-hidden="true" />} onClick={resetFilters} disabled={!hasFilters && sort === 'priority'}>Reset filters</Button></div>
        <div className="queue-controls">
          <SearchInput label="Search work queue" placeholder="Client, return, owner, or status" value={query} onValueChange={setQuery} />
          <SelectField label="Owner" value={filters.owner} onChange={(e) => setFilter('owner', e.target.value)} options={[{label:'All owners',value:'all'},{label:'Maya Chen',value:users.maya.id},{label:'Alex Rivera',value:users.alex.id},{label:'Taylor Morgan',value:users.taylor.id},{label:'Unassigned',value:'unassigned'}]} />
          <SelectField label="Status" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} options={[{label:'All statuses',value:'all'},...statusOptions]} />
          <SelectField label="Urgency" value={filters.urgency} onChange={(e) => setFilter('urgency', e.target.value)} options={[{label:'All urgency',value:'all'},...(['low','normal','high','critical'] as Urgency[]).map(value => ({label:value[0].toUpperCase()+value.slice(1),value}))]} />
          <SelectField label="Blocker" value={filters.blocker} onChange={(e) => setFilter('blocker', e.target.value)} options={[{label:'Any blocker state',value:'all'},{label:'Blocked',value:'blocked'},{label:'Not blocked',value:'clear'}]} />
          <SelectField label="Due date" value={filters.due} onChange={(e) => setFilter('due', e.target.value)} options={[{label:'Any due date',value:'all'},{label:'Overdue',value:'overdue'},{label:'Next 7 days',value:'week'},{label:'Next 30 days',value:'month'}]} />
          <SelectField label="AI risk" value={filters.risk} onChange={(e) => setFilter('risk', e.target.value)} options={[{label:'Any AI risk',value:'all'},{label:'High',value:'high'},{label:'Medium',value:'medium'},{label:'Low',value:'low'},{label:'None',value:'none'}]} />
          <SelectField label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} options={[{label:'Recommended priority',value:'priority'},{label:'Due date',value:'dueDate'},{label:'Client name',value:'client'},{label:'Last activity',value:'activity'}]} />
        </div>

        <div className="queue-results" aria-live="polite">
          {(isLoading || previewState === 'loading') && <LoadingState label="Prioritizing 181 returns…" />}
          {!isLoading && previewState === 'error' && <ErrorState title="The work queue could not be loaded" description="This is a simulated error. No return data was changed." onRetry={() => setParams({})} />}
          {!isLoading && previewState === 'empty' && <EmptyState title="No returns have been assigned" description="New returns will appear here when the firm adds them." action={<Button variant="secondary" onClick={() => setParams({})}>Restore sample data</Button>} />}
          {!isLoading && !previewState && filtered.length === 0 && <EmptyState title="No returns match these filters" description="Broaden your search or reset the filters to see the full work queue." action={<Button variant="secondary" onClick={resetFilters}>Reset filters</Button>} />}
          {!isLoading && !previewState && filtered.length > 0 && <ol className="work-list">{filtered.slice(0, 30).map((record, index) => <WorkItem key={record.taxReturn.id} record={record} rank={index + 1} />)}</ol>}
          {!isLoading && !previewState && filtered.length > 30 && <p className="queue-limit">Showing the first 30 results. Use filters to narrow {filtered.length} matching returns.</p>}
        </div>
      </Card>
    </div>
  )
}

const statusOptions: Array<{label:string;value:ReturnStatus}> = [
  {label:'Not started',value:'notStarted'},{label:'Collecting documents',value:'collectingDocuments'},{label:'In preparation',value:'preparation'},{label:'Waiting on client',value:'waitingOnClient'},{label:'Review',value:'review'},{label:'Ready for approval',value:'readyForApproval'},{label:'Complete',value:'complete'},
]

function Metric({ label, value, icon, detail }: { label: string; value: number; icon: React.ReactNode; detail: string }) {
  return <Card className="metric-card"><span className="metric-card__icon" aria-hidden="true">{icon}</span><div><strong>{value}</strong><span>{label}</span><small>{detail}</small></div></Card>
}

function WorkItem({ record, rank }: { record: DashboardRecord; rank: number }) {
  const { client, taxReturn, priority } = record
  const owner = taxReturn.ownerId ? ownerNames[taxReturn.ownerId] ?? 'Unknown owner' : 'Unassigned'
  return (
    <li className="work-item">
      <div className="work-item__rank" aria-label={`Priority rank ${rank}`}><span>{rank}</span><small>{priority.score}</small></div>
      <div className="work-item__main"><div className="work-item__title"><Link to={`/returns/${taxReturn.id}`}>{client.name}</Link>{taxReturn.id === jordanReturn.id && <Badge tone="ai">Demo</Badge>}<Badge tone={toneForPriority(priority.level)} dot>{priority.level} priority</Badge></div><p>{taxReturn.title}</p><div className="priority-reasons" aria-label="Priority reasons">{priority.reasons.slice(0, 3).map((reason) => <span key={reason.code}><Sparkles size={13} aria-hidden="true" />{reason.label} +{reason.points}</span>)}{priority.reasons.length === 0 && <span>Routine workflow · no priority flags</span>}</div></div>
      <dl className="work-item__facts"><div><dt>Owner</dt><dd>{owner}</dd></div><div><dt>Next action</dt><dd>{taxReturn.nextAction}</dd></div><div><dt>Due</dt><dd>{formatDate(taxReturn.dueDate)}</dd></div><div><dt>Blocker</dt><dd>{taxReturn.blockerSummary ?? 'No blocker'}</dd></div></dl>
      <Link className="work-item__open" to={`/returns/${taxReturn.id}`} aria-label={`Open ${client.name} return`}><ArrowRight size={19} aria-hidden="true" /></Link>
    </li>
  )
}
