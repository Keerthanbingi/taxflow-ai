import { describe, expect, it } from 'vitest'
import { generateMockReturns, users } from '../../data'
import { defaultDashboardFilters, filterAndSortDashboardRecords, hasDetailedReturn, type DashboardRecord } from './dashboardModel'

const ownerNames = { [users.maya.id]: users.maya.name, [users.alex.id]: users.alex.name }

function records(): DashboardRecord[] {
  return generateMockReturns({ count: 3, seed: 42 }).map((record, index) => ({
    ...record,
    priority: { ...record.priority, score: [25, 90, 55][index] ?? 0 },
    lastActivity: `2026-03-${String(index + 1).padStart(2, '0')}T12:00:00Z`,
  }))
}

describe('dashboard model', () => {
  it('orders work by descending recommended priority', () => {
    const result = filterAndSortDashboardRecords(records(), {
      query: '', filters: defaultDashboardFilters, sort: 'priority', asOfDate: '2026-03-10', ownerNames,
    })
    expect(result.map((record) => record.priority.score)).toEqual([90, 55, 25])
  })

  it('marks only the implemented Jordan return as actionable', () => {
    expect(hasDetailedReturn('return-jordan-2025')).toBe(true)
    expect(hasDetailedReturn('return-generated-001')).toBe(false)
  })

  it('combines search, owner, status, urgency, blocker, due-date, and AI-risk filters', () => {
    const [first, second, third] = records()
    if (!first || !second || !third) throw new Error('Expected three records')
    const target: DashboardRecord = {
      ...first,
      client: { ...first.client, name: 'Target Client' },
      taxReturn: { ...first.taxReturn, title: 'Target Client return', ownerId: users.maya.id, status: 'review', urgency: 'high', blockerSummary: 'Needs response', dueDate: '2026-03-12', aiRisk: 'high' },
    }
    const result = filterAndSortDashboardRecords([
      target,
      { ...second, taxReturn: { ...second.taxReturn, ownerId: users.alex.id, status: 'review', urgency: 'high', blockerSummary: 'Needs response', dueDate: '2026-03-12', aiRisk: 'high' } },
      { ...third, taxReturn: { ...third.taxReturn, ownerId: users.maya.id, status: 'review', urgency: 'high', blockerSummary: 'Needs response', dueDate: '2026-03-12', aiRisk: 'low' } },
    ], {
      query: 'Target',
      filters: { owner: users.maya.id, status: 'review', urgency: 'high', blocker: 'blocked', due: 'week', risk: 'high' },
      sort: 'priority',
      asOfDate: '2026-03-10',
      ownerNames,
    })
    expect(result).toHaveLength(1)
    expect(result[0]?.client.name).toBe('Target Client')
  })
})
