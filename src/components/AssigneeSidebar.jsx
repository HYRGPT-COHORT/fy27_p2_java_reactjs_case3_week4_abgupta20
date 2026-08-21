import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogoutIcon from '@mui/icons-material/Logout';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../api/issueService';
import {
  getUserId,
  getUserName,
  getUserEmail,
  getProfileImage,
} from '../utils/models';

// side menu for the assignee
const AssigneeSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [issueCount, setIssueCount] = useState(0);

  // count how many issues are assigned to this user
  useEffect(() => {
    const userId = getUserId(user);
    if (!userId) return;
    issueService
      .getIssuesByAssignee(userId)
      .then((data) => setIssueCount(Array.isArray(data) ? data.length : 0))
      .catch(() => setIssueCount(0));
  }, [user]);

  // log out and go back to the login page
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const avatarImg = getProfileImage(user);

  return (
    <div className="sidebar">
      <div className="sidebar-profile">
        {avatarImg ? (
          <img className="sidebar-avatar" src={avatarImg} alt={getUserName(user)} />
        ) : (
          <span className="sidebar-avatar">{getUserName(user)?.[0]}</span>
        )}
        <span className="sidebar-name">{getUserName(user)}</span>
        <span className="sidebar-email">{getUserEmail(user)}</span>
      </div>

      <hr className="sidebar-divider" />

      <div className="stat-tile row">
        <AssignmentIndIcon style={{ color: '#60a5fa' }} />
        <div>
          <div className="stat-number">{issueCount}</div>
          <div className="stat-label">Issues assigned to you</div>
        </div>
      </div>

      <div className="sidebar-flex" />

      <button type="button" className="logout-btn" onClick={handleLogout}>
        <LogoutIcon fontSize="small" />
        Logout
      </button>
    </div>
  );
};

export default AssigneeSidebar;
