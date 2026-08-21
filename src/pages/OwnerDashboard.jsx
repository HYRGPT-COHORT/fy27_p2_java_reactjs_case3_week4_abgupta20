import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import AppLayout from '../components/AppLayout';
import OwnerSidebar from '../components/OwnerSidebar';
import StatusColumns from '../components/StatusColumns';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../api/projectService';
import { issueService } from '../api/issueService';
import { userService } from '../api/userService';
import {
  getUserId,
  getUserName,
  getProjectId,
  getProjectName,
  getProjectStartDate,
  getProjectEndDate,
  getIssueId,
  getIssueSummary,
  getIssueDescription,
  getIssueAssigneeId,
  getIssuePriority,
  formatDate,
} from '../utils/models';
import { regexMatch } from '../utils/validators';
import { PRIORITY_OPTIONS } from '../constants/enums';

// the owner's main screen - lists their projects and the issues in each,
// with a search box and assignee/priority filters on top.

const OwnerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [issues, setIssues] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingIssues, setLoadingIssues] = useState(false);

  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  // load my projects + the full user list on mount
  useEffect(() => {
    const userId = getUserId(user);
    if (!userId) return;
    setLoadingProjects(true);
    projectService
      .getProjectsByUser(userId)
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setProjects(list);
        if (list.length) setSelectedProject(String(getProjectId(list[0])));
      })
      .catch(() => setProjects([]))
      .finally(() => setLoadingProjects(false));

    userService
      .getUsers()
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]));
  }, [user]);

  // whenever the picked project changes, refetch its issues
  useEffect(() => {
    if (!selectedProject) {
      setIssues([]);
      return;
    }
    setLoadingIssues(true);
    const request =
      selectedProject === 'ALL'
        ? issueService.getIssuesByUser(getUserId(user))
        : issueService.getIssuesByProject(selectedProject);
    request
      .then((data) => setIssues(Array.isArray(data) ? data : []))
      .catch(() => setIssues([]))
      .finally(() => setLoadingIssues(false));
  }, [selectedProject, user]);

  // id -> user / id -> project maps so we can show names instead of raw ids
  const usersById = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      map[getUserId(u)] = u;
    });
    return map;
  }, [users]);

  const projectsById = useMemo(() => {
    const map = {};
    projects.forEach((p) => {
      map[getProjectId(p)] = p;
    });
    return map;
  }, [projects]);

  // the assignees that actually show up on these issues (for the filter dropdown)
  const assigneeOptions = useMemo(() => {
    const ids = [...new Set(issues.map(getIssueAssigneeId).filter(Boolean))];
    return ids.map((id) => ({ id, name: getUserName(usersById[id]) || `User ${id}` }));
  }, [issues, usersById]);

  // apply the search box + the assignee/priority filters
  const filteredIssues = useMemo(
    () =>
      issues
        .filter((i) => regexMatch(search, getIssueSummary(i), getIssueDescription(i)))
        .filter((i) =>
          assigneeFilter && assigneeFilter !== 'ALL'
            ? String(getIssueAssigneeId(i)) === String(assigneeFilter)
            : true,
        )
        .filter((i) =>
          priorityFilter && priorityFilter !== 'ALL'
            ? getIssuePriority(i) === priorityFilter
            : true,
        ),
    [issues, search, assigneeFilter, priorityFilter],
  );

  const projectTitle =
    projects.find((p) => String(getProjectId(p)) === String(selectedProject)) || null;

  // nothing to show yet
  if (!loadingProjects && projects.length === 0) {
    return (
      <AppLayout sidebar={<OwnerSidebar />} title="Issue Tracking System">
        <div className="loading-center" style={{ flexDirection: 'column', gap: 16 }}>
          <h2 className="text-muted">No Projects Available</h2>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={() => navigate('/owner/projects/new')}
          >
            <CreateNewFolderIcon fontSize="small" />
            Create Project
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      sidebar={<OwnerSidebar />}
      title="Issue Tracking System"
      showSearch
      search={search}
      onSearchChange={setSearch}
    >
      <div className="panel" style={{ marginBottom: 24 }}>
        <h2 className="section-title">Project Dashboard</h2>

        {/* Project name (selector) + owner name */}
        <div className="dashboard-meta">
          <div className="form-field" style={{ flex: 1, minWidth: 240 }}>
            <label className="form-label" htmlFor="od-project">Project Name</label>
            <select
              id="od-project"
              className="form-select"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="ALL">All</option>
              {projects.map((p) => (
                <option key={getProjectId(p)} value={String(getProjectId(p))}>
                  {getProjectName(p)}
                </option>
              ))}
            </select>
          </div>
          <div className="owner-name">
            <span className="text-muted">Project Owner Name: </span>
            <strong>{getUserName(user) || '—'}</strong>
          </div>
        </div>

        {/* Start / End date line */}
        {projectTitle && (
          <div className="dashboard-dates">
            Start Date: {formatDate(getProjectStartDate(projectTitle))} &nbsp;|&nbsp; End Date:{' '}
            {formatDate(getProjectEndDate(projectTitle))}
          </div>
        )}

        {/* Filters */}
        <div className="form-row">
          <div className="form-field">
            <label className="form-label" htmlFor="od-assignee">Filter by Assignee</label>
            <select
              id="od-assignee"
              className="form-select"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              {assigneeOptions.map((a) => (
                <option key={a.id} value={String(a.id)}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="od-priority">Filter by Priority</label>
            <select
              id="od-priority"
              className="form-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p.value} value={String(p.value)}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loadingProjects || loadingIssues ? (
        <div className="loading-center">Loading…</div>
      ) : (
        <StatusColumns
          issues={filteredIssues}
          usersById={usersById}
          projectsById={projectsById}
          onCardClick={(issue) => navigate(`/owner/issues/${getIssueId(issue)}`)}
        />
      )}
    </AppLayout>
  );
};

export default OwnerDashboard;
