import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { roles, users } from '../data'
import { IssueWorkspace } from '../features/collaboration/IssueWorkspace'
import { AppShell } from './AppShell'
import { getNavigationItems } from './navigation'
import { RoleContext } from './role-context'
import { ClientExperienceProvider } from '../features/client/ClientExperienceProvider'
import { WorkflowProvider } from '../features/workflow/WorkflowProvider'

describe('role-aware experiences', () => {
  it('returns navigation appropriate to each staff role', () => {
    expect(getNavigationItems('preparer').map((item) => item.label)).toEqual(['Work Queue', 'Returns', 'Documents', 'Requests'])
    expect(getNavigationItems('reviewer').map((item) => item.label)).toEqual(['Review Queue', 'Returns', 'Issues'])
  })

  it('does not render staff navigation for a client user', () => {
    render(
      <MemoryRouter initialEntries={['/client/home']}>
        <RoleContext.Provider value={{ activeUser: users.jordan, activeRole: roles.client, selectUser: vi.fn() }}>
          <Routes><Route element={<AppShell />}><Route path="*" element={<div>Client page</div>} /></Route></Routes>
        </RoleContext.Provider>
      </MemoryRouter>,
    )

    expect(screen.getAllByRole('link', { name: 'Home' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: 'Work Queue' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Returns' })).not.toBeInTheDocument()
  })

  it('excludes internal firm notes from client mode', () => {
    render(
      <MemoryRouter initialEntries={['/returns/return-jordan-2025/issues/issue-interest-conflict?field=field-interest']}>
        <RoleContext.Provider value={{ activeUser: users.jordan, activeRole: roles.client, selectUser: vi.fn() }}>
          <ClientExperienceProvider><WorkflowProvider><Routes><Route path="/returns/:returnId/issues/:issueId" element={<IssueWorkspace />} /></Routes></WorkflowProvider></ClientExperienceProvider>
        </RoleContext.Provider>
      </MemoryRouter>,
    )

    expect(screen.getByText(/your bank statement shows two possible interest amounts/i)).toBeInTheDocument()
    expect(screen.queryByText(/internal note: verify whether page 2/i)).not.toBeInTheDocument()
    expect(screen.queryByText('Internal firm note')).not.toBeInTheDocument()
  })
})
