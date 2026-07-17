import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './AppShell'
import { RoleProvider } from './RoleProvider'
import { useRole } from './role-context'
import { CpaDashboard } from '../features/dashboard/CpaDashboard'
import { ReturnReviewWorkspace } from '../features/return-review/ReturnReviewWorkspace'
import {
  ClientHome,
  DocumentPage,
  NotFoundPage,
  RequestPage,
} from '../features/placeholders/PlaceholderPages'
import { IssueWorkspace } from '../features/collaboration/IssueWorkspace'
import './App.css'

function HomeRedirect() {
  const { activeRole } = useRole()
  return <Navigate replace to={activeRole.kind === 'client' ? '/client/home' : '/cpa/dashboard'} />
}

export default function App() {
  return (
    <RoleProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="cpa/dashboard" element={<CpaDashboard />} />
          <Route path="returns/:returnId" element={<ReturnReviewWorkspace />} />
          <Route path="returns/:returnId/issues/:issueId" element={<IssueWorkspace />} />
          <Route path="client/home" element={<ClientHome />} />
          <Route path="client/requests/:requestId" element={<RequestPage />} />
          <Route path="documents/:documentId" element={<DocumentPage />} />
          <Route path="not-found" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </RoleProvider>
  )
}
