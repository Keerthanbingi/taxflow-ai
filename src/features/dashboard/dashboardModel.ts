import type { GeneratedReturnRecord } from '../../data'

export type DashboardSortKey = 'priority' | 'dueDate' | 'client' | 'activity'

export type DashboardFilters = {
  owner: string
  status: string
  urgency: string
  blocker: string
  due: string
  risk: string
}

export type DashboardRecord = GeneratedReturnRecord & { lastActivity: string }

export const defaultDashboardFilters: DashboardFilters = {
  owner: 'all',
  status: 'all',
  urgency: 'all',
  blocker: 'all',
  due: 'all',
  risk: 'all',
}

type DashboardQuery = {
  query: string
  filters: DashboardFilters
  sort: DashboardSortKey
  asOfDate: string
  ownerNames: Record<string, string>
  featuredReturnId?: string
}

export function filterAndSortDashboardRecords(records: DashboardRecord[], options: DashboardQuery) {
  const normalized = options.query.trim().toLowerCase()
  const filtered = records.filter(({ client, taxReturn }) => {
    const owner = taxReturn.ownerId ? options.ownerNames[taxReturn.ownerId] ?? 'Unknown owner' : 'Unassigned'
    const searchable = `${client.name} ${taxReturn.title} ${taxReturn.id} ${owner} ${taxReturn.statusLabel}`.toLowerCase()
    const dueDays = daysUntil(options.asOfDate, taxReturn.dueDate)

    return (!normalized || searchable.includes(normalized))
      && (options.filters.owner === 'all' || (options.filters.owner === 'unassigned' ? !taxReturn.ownerId : taxReturn.ownerId === options.filters.owner))
      && (options.filters.status === 'all' || taxReturn.status === options.filters.status)
      && (options.filters.urgency === 'all' || taxReturn.urgency === options.filters.urgency)
      && (options.filters.blocker === 'all' || (options.filters.blocker === 'blocked') === Boolean(taxReturn.blockerSummary))
      && (options.filters.due === 'all' || (options.filters.due === 'overdue' ? dueDays < 0 : options.filters.due === 'week' ? dueDays >= 0 && dueDays <= 7 : dueDays >= 0 && dueDays <= 30))
      && (options.filters.risk === 'all' || taxReturn.aiRisk === options.filters.risk)
  })

  return [...filtered].sort((a, b) => {
    if (options.sort === 'dueDate') return a.taxReturn.dueDate.localeCompare(b.taxReturn.dueDate)
    if (options.sort === 'client') return a.client.name.localeCompare(b.client.name)
    if (options.sort === 'activity') return b.lastActivity.localeCompare(a.lastActivity)
    if (a.taxReturn.id === options.featuredReturnId) return -1
    if (b.taxReturn.id === options.featuredReturnId) return 1
    return b.priority.score - a.priority.score || a.taxReturn.dueDate.localeCompare(b.taxReturn.dueDate)
  })
}

function daysUntil(asOfDate: string, date: string) {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${asOfDate}T00:00:00Z`)) / 86_400_000)
}
