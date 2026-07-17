import { useMemo, useState, type FormEvent } from 'react'
import {
  Building2,
  ClipboardCheck,
  FileText,
  FolderOpen,
  Home,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  TriangleAlert,
  Users,
} from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { organizations, roles, userList } from '../data'
import type { Role } from '../types'
import { Avatar, SearchInput } from '../components/ui'
import { useRole } from './role-context'

type NavigationItem = { label: string; to: string; icon: typeof Home }

const navigation: Record<Role['kind'], NavigationItem[]> = {
  preparer: [
    { label: 'Work Queue', to: '/cpa/dashboard', icon: LayoutDashboard },
    { label: 'Returns', to: '/returns/return-jordan-2025', icon: FileText },
    { label: 'Documents', to: '/documents/document-w2-acme', icon: FolderOpen },
    { label: 'Requests', to: '/client/requests/request-charity-receipt', icon: Inbox },
  ],
  reviewer: [
    { label: 'Review Queue', to: '/cpa/dashboard', icon: ClipboardCheck },
    { label: 'Returns', to: '/returns/return-jordan-2025', icon: FileText },
    { label: 'Issues', to: '/returns/return-jordan-2025/issues/issue-interest-conflict', icon: TriangleAlert },
  ],
  client: [
    { label: 'Home', to: '/client/home', icon: Home },
    { label: 'Documents', to: '/documents/document-w2-acme', icon: FolderOpen },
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

const breadcrumbLabels: Record<string, string> = {
  cpa: 'CPA workspace', dashboard: 'Work Queue', returns: 'Returns', issues: 'Issues',
  client: 'Client workspace', home: 'Home', requests: 'Requests', documents: 'Documents',
  'not-found': 'Page not found',
}

function Breadcrumbs() {
  const location = useLocation()
  const parts = location.pathname.split('/').filter(Boolean)
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        <li>TaxFlow</li>
        {parts.map((part, index) => (
          <li key={`${part}-${index}`} aria-current={index === parts.length - 1 ? 'page' : undefined}>
            {breadcrumbLabels[part] ?? (part.startsWith('return-') ? '2025 return' : 'Detail')}
          </li>
        ))}
      </ol>
    </nav>
  )
}

function Navigation({ compact = false }: { compact?: boolean }) {
  const { activeRole } = useRole()
  const items = navigation[activeRole.kind]
  return (
    <nav className={compact ? 'compact-navigation' : 'side-navigation'} aria-label={compact ? 'Compact navigation' : 'Primary navigation'}>
      {items.map(({ label, to, icon: Icon }) => (
        <NavLink key={label} to={to} className={({ isActive }) => isActive ? 'app-nav-link app-nav-link--active' : 'app-nav-link'}>
          <Icon size={18} aria-hidden="true" /><span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function AppShell() {
  const { activeUser, activeRole, selectUser } = useRole()
  const navigate = useNavigate()
  const [globalSearch, setGlobalSearch] = useState('')
  const roleOptions = useMemo(() => userList.map((user) => {
    const role = Object.values(roles).find((item) => item.id === user.activeRoleId)
    return { user, label: `${user.name} — ${role?.label ?? 'User'}` }
  }), [])

  function submitGlobalSearch(event: FormEvent) {
    event.preventDefault()
    const query = globalSearch.trim()
    if (!query) return
    navigate(activeRole.kind === 'client' ? `/not-found?query=${encodeURIComponent(query)}` : `/cpa/dashboard?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink to="/" className="app-brand" aria-label="TaxFlow home">
          <span className="app-brand__mark"><ShieldCheck size={22} aria-hidden="true" /></span>
          <span><strong>TaxFlow</strong><small>Prototype workspace</small></span>
        </NavLink>
        <p className="app-sidebar__label">{organizations.firm.name}</p>
        <Navigation />
        <div className="app-sidebar__footer"><Settings size={16} aria-hidden="true" /> Simulated workspace</div>
      </aside>

      <div className="app-workspace">
        <header className="app-header">
          <div className="app-header__mobile-brand"><ShieldCheck size={21} aria-hidden="true" /><strong>TaxFlow</strong></div>
          <form className="global-search" role="search" onSubmit={submitGlobalSearch}>
            <SearchInput label="Search all TaxFlow records" hideLabel placeholder="Search clients, returns, documents…" value={globalSearch} onValueChange={setGlobalSearch} />
            <button className="global-search__submit" type="submit" aria-label="Submit global search"><Search size={17} aria-hidden="true" /></button>
          </form>
          <div className="user-switcher">
            <Avatar name={activeUser.name} size="small" />
            <label>
              <span className="sr-only">Switch active user and role</span>
              <select value={activeUser.id} onChange={(event) => selectUser(event.target.value)} aria-label="Switch active user and role">
                {roleOptions.map(({ user, label }) => <option key={user.id} value={user.id}>{label}</option>)}
              </select>
            </label>
            <span className="user-switcher__role">{activeRole.label}</span>
          </div>
        </header>
        <Navigation compact />
        <div className="app-content-frame">
          <Breadcrumbs />
          <main className="app-main" id="main-content"><Outlet /></main>
          <footer className="prototype-disclaimer"><ShieldCheck size={16} aria-hidden="true" /><span><strong>Prototype:</strong> {activeRole.kind === 'client' ? 'All information and actions are fictional and simulated. No real documents are sent.' : 'All tax, client, workflow, and AI behavior is fictional and simulated.'}</span></footer>
        </div>
      </div>
    </div>
  )
}
