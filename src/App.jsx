import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import { isOwner } from './utils/models'

import Login from './pages/Login'
import Signup from './pages/Signup'
import OwnerDashboard from './pages/OwnerDashboard'
import CreateProject from './pages/CreateProject'
import CreateIssue from './pages/CreateIssue'
import IssueDetail from './pages/IssueDetail'
import EditIssue from './pages/EditIssue'
import AssigneeDashboard from './pages/AssigneeDashboard'
import AssigneeIssueDetail from './pages/AssigneeIssueDetail'

//when you open login the app homeredirect checks if sommeone is logged in or not. If not it sends them to login page.
// If they are logged in it checks if they are owner or assignee and sends them to the respective dashboard.
function HomeRedirect() {   
  const { user, isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Navigate to={isOwner(user) ? '/owner' : '/assignee'} replace />
}

//so the first thing that happens :the router checks the url and renders the matching page.

function App() {
  return (
    <AuthProvider>
      {/* the router picks which page to show from the url */}
      <BrowserRouter>

        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Project Owner */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute role="owner">
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/projects/new"
            element={
              <ProtectedRoute role="owner">
                <CreateProject />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/issues/new"
            element={
              <ProtectedRoute role="owner">
                <CreateIssue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/issues/:id"
            element={
              <ProtectedRoute role="owner">
                <IssueDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/issues/:id/edit"
            element={
              <ProtectedRoute role="owner">
                <EditIssue />
              </ProtectedRoute>
            }
          />

          {/* Assignee */}
          <Route
            path="/assignee"
            element={
              <ProtectedRoute role="assignee">
                <AssigneeDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assignee/issues/:id"
            element={
              <ProtectedRoute role="assignee">
                <AssigneeIssueDetail />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

