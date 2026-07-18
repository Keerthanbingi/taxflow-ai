import { Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppShell } from './AppShell'
import { RoleProvider } from './RoleProvider'
import { useRole } from './role-context'
import { CpaDashboard } from '../features/dashboard/CpaDashboard'
import { ReturnReviewWorkspace } from '../features/return-review/ReturnReviewWorkspace'
import {
  DocumentPage,
  NotFoundPage,
} from '../features/placeholders/PlaceholderPages'
import { IssueWorkspace } from '../features/collaboration/IssueWorkspace'
import { ClientExperienceProvider } from '../features/client/ClientExperienceProvider'
import { ClientHome } from '../features/client/ClientHome'
import { ClientRequestPage } from '../features/client/ClientRequestPage'
import { WorkflowProvider } from '../features/workflow/WorkflowProvider'
import './App.css'

function HomeRedirect() {
  const { activeRole } = useRole()
  return <Navigate replace to={activeRole.kind === 'client' ? '/client/home' : '/cpa/dashboard'} />
}

function StaffRoute({ children }: { children: ReactNode }) {
  const { activeRole } = useRole()
  return activeRole.kind === 'client' ? <Navigate replace to="/client/home" /> : children
}

export default function App() {
  return (
    <RoleProvider>
      <ClientExperienceProvider><WorkflowProvider><Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="cpa/dashboard" element={<StaffRoute><CpaDashboard /></StaffRoute>} />
          <Route path="returns/:returnId" element={<StaffRoute><ReturnReviewWorkspace /></StaffRoute>} />
          <Route path="returns/:returnId/issues/:issueId" element={<IssueWorkspace />} />
          <Route path="client/home" element={<ClientHome />} />
          <Route path="client/requests/:requestId" element={<ClientRequestPage />} />
          <Route path="documents/:documentId" element={<DocumentPage />} />
          <Route path="not-found" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes></WorkflowProvider></ClientExperienceProvider>
    </RoleProvider>
  )
}
