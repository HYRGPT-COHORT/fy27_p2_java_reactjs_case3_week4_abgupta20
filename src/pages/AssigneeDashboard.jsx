import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import AssigneeSidebar from '../components/AssigneeSidebar';
import StatusColumns from '../components/StatusColumns';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../api/issueService';
import { userService } from '../api/userService';
import { projectService } from '../api/projectService';
import {
  getUserId,
  getProjectId,
  getIssueId,
  getIssueSummary,
  getIssueDescription,
} from '../utils/models';
import { regexMatch } from '../utils/validators';

const AssigneeDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
// grab the issues assigned to me plus users + projects for the name lookups
  useEffect(() => { 
    const userId = getUserId(user);
    if (!userId) return;
    setLoading(true);
    issueService
      .getIssuesByAssignee(userId)
      .then((data) => setIssues(Array.isArray(data) ? data : []))
      .catch(() => setIssues([]))
      .finally(() => setLoading(false));
    userService
      .getUsers()
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]));
    projectService
      .getProjects()
      .then((data) => setProjects(Array.isArray(data) ? data : []))
      .catch(() => setProjects([]));
  }, [user]);
// id then  user / id then project maps so we can show names instead of raw ids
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

  // keep only the issues that match what is typed in the search box
  const filteredIssues = useMemo(
    () =>
      issues.filter((i) =>
        regexMatch(search, getIssueSummary(i), getIssueDescription(i)),
      ),
    [issues, search],
  );
// show the board, or a loader while things are still loading in
  return (
    <AppLayout
      sidebar={<AssigneeSidebar />}
      title="Issue Tracking System"
      showSearch
      search={search}
      onSearchChange={setSearch}
    >
      {loading ? (
        <div className="loading-center">Loading…</div>
      ) : (
        <StatusColumns
          issues={filteredIssues}
          usersById={usersById}
          projectsById={projectsById}
          onCardClick={(issue) => navigate(`/assignee/issues/${getIssueId(issue)}`)}
        />
      )}
    </AppLayout>
  );
};

export default AssigneeDashboard;
