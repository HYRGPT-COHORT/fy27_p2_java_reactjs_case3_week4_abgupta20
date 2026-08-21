import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AddTaskIcon from '@mui/icons-material/AddTask';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../api/projectService';
import { issueService } from '../api/issueService';
import {
  getUserId,
  getUserName,
  getUserEmail,
  getProfileImage,
} from '../utils/models';

// the links shown in the owner side menu
const navItems = [
  { label: 'Project Dashboard', icon: <DashboardIcon fontSize="small" />, to: '/owner' },
  { label: 'Create Issue', icon: <AddTaskIcon fontSize="small" />, to: '/owner/issues/new' },
  { label: 'Create Project', icon: <CreateNewFolderIcon fontSize="small" />, to: '/owner/projects/new' },
];

// side menu for the project owner
const OwnerSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [projectCount, setProjectCount] = useState(0);
  const [issueCount, setIssueCount] = useState(0);

  // count how many projects and issues this owner has made
  useEffect(() => {
    const userId = getUserId(user);
    if (!userId) return;
    projectService
      .getProjectsByUser(userId)
      .then((data) => setProjectCount(Array.isArray(data) ? data.length : 0))
      .catch(() => setProjectCount(0));
    issueService
      .getIssuesByUser(userId)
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

      <div className="sidebar-stats">
        <div className="stat-tile">
          <div className="stat-number">{projectCount}</div>
          <div className="stat-label">Projects Created</div>
        </div>
        <div className="stat-tile">
          <div className="stat-number">{issueCount}</div>
          <div className="stat-label">Issues Created</div>
        </div>
      </div>

      <hr className="sidebar-divider" />

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const selected = location.pathname === item.to;
          return (
            <button
              key={item.to}
              type="button"
              className={`nav-link${selected ? ' active' : ''}`}
              onClick={() => navigate(item.to)}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>

      <button type="button" className="logout-btn" onClick={handleLogout}>
        <LogoutIcon fontSize="small" />
        Logout
      </button>
    </div>
  );
};

export default OwnerSidebar;
