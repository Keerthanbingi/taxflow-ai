import { Building2, ClipboardCheck, FileText, FolderOpen, Home, Inbox, LayoutDashboard, MessageSquare, TriangleAlert, Users } from 'lucide-react'
import type { Role } from '../types'

export type NavigationItem = { label: string; to: string; icon: typeof Home }

const navigation: Record<Role['kind'], NavigationItem[]> = {
  preparer: [
    { label: 'Work Queue', to: '/cpa/dashboard', icon: LayoutDashboard },
    { label: 'Returns', to: '/returns/return-jordan-2025', icon: FileText },
    { label: 'Documents', to: '/documents/doc-w2-acme?field=field-wages', icon: FolderOpen },
    { label: 'Requests', to: '/client/requests/request-charity-receipt', icon: Inbox },
  ],
  reviewer: [
    { label: 'Review Queue', to: '/cpa/dashboard', icon: ClipboardCheck },
    { label: 'Returns', to: '/returns/return-jordan-2025', icon: FileText },
    { label: 'Issues', to: '/returns/return-jordan-2025/issues/issue-interest-conflict', icon: TriangleAlert },
  ],
  client: [
    { label: 'Home', to: '/client/home', icon: Home },
    { label: 'Documents', to: '/documents/doc-w2-acme?field=field-wages', icon: FolderOpen },
    { label: 'Messages', to: '/returns/return-jordan-2025/issues/issue-interest-conflict?field=field-interest', icon: MessageSquare },
  ],
  firmAdministrator: [
    { label: 'Firm', to: '/cpa/dashboard', icon: Building2 },
    { label: 'Team', to: '/not-found?feature=team', icon: Users },
    { label: 'Workload', to: '/cpa/dashboard', icon: LayoutDashboard },
  ],
  seasonalStaff: [
    { label: 'Work Queue', to: '/cpa/dashboard', icon: LayoutDashboard },
    { label: 'Returns', to: '/returns/return-jordan-2025', icon: FileText },
  ],
}

export function getNavigationItems(roleKind: Role['kind']) {
  return navigation[roleKind]
}
