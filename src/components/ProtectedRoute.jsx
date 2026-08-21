import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isOwner, isAssignee } from '../utils/models';

// keeps you out of a page if you're not logged in or have the wrong role
export default function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // no one is logged in so send them to the login page
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // owner only page but this user is not an owner
  if (role === 'owner' && !isOwner(user)) {
    return <Navigate to="/assignee" replace />;
  }
  // assignee only page but this user is not an assignee
  if (role === 'assignee' && !isAssignee(user)) {
    return <Navigate to="/owner" replace />;
  }

  return children;
}
