import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AppLayout from '../components/AppLayout';
import OwnerSidebar from '../components/OwnerSidebar';
import { issueService } from '../api/issueService';
import { userService } from '../api/userService';
import { projectService } from '../api/projectService';
import {
  getIssueSummary,
  getIssueDescription,
  getIssueStatus,
  getIssuePriority,
  getIssueType,
  getIssueAssigneeId,
  getIssueProjectId,
  getIssueCreatedDate,
  getIssueUpdatedDate,
  getIssueStoryPoint,
  getIssueSprint,
  getIssueTags,
  getUserId,
  getUserName,
  getProfileImage,
  getProjectName,
  formatDate,
} from '../utils/models';
import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  TYPE_LABELS,
  PRIORITY_COLORS,
} from '../constants/enums';

// small helper that shows a label with its value
const Field = ({ label, children }) => (
  <div className="detail-field">
    <div className="detail-label">{label}</div>
    <div className="detail-value">{children}</div>
  </div>
);

// full details page for one issue as the owner sees it
const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [assignee, setAssignee] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(true);

  // load the issue and then its assignee and project name
  useEffect(() => {
    setLoading(true);
    issueService
      .getIssue(id)
      .then(async (data) => {
        setIssue(data);
        const assigneeId = getIssueAssigneeId(data);
        const projectId = getIssueProjectId(data);
        if (assigneeId) {
          userService
            .getUsers()
            .then((users) => {
              const list = Array.isArray(users) ? users : [];
              const found = list.find(
                (u) => String(getUserId(u)) === String(assigneeId),
              );
              setAssignee(found || null);
            })
            .catch(() => {
              userService.getUser(assigneeId).then(setAssignee).catch(() => {});
            });
        }
        if (projectId) {
          projectService
            .getProject(projectId)
            .then((p) => setProjectName(getProjectName(p)))
            .catch(() => {});
        }
      })
      .catch(() => setIssue(null))
      .finally(() => setLoading(false));
  }, [id]);

  const assigneeImg = assignee ? getProfileImage(assignee) : null;
  const assigneeName = assignee ? getUserName(assignee) : '';

  return (
    <AppLayout sidebar={<OwnerSidebar />} title="Issue Tracking System">
      {loading ? (
        <div className="loading-center">Loading…</div>
      ) : !issue ? (
        <p className="text-muted">Issue not found.</p>
      ) : (
        <div className="panel" style={{ maxWidth: 820, margin: '0 auto' }}>
          <h2 className="panel-title">Issue Details</h2>

          <div className="detail-toolbar">
            <button type="button" className="btn btn-outline" onClick={() => navigate('/owner')}>
              <ArrowBackIcon fontSize="small" />
              Back
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/owner/issues/${id}/edit`)}
            >
              <EditIcon fontSize="small" />
              Edit
            </button>
          </div>

          <h3 style={{ fontSize: 22, fontWeight: 800, margin: '12px 0 8px' }}>
            {getIssueSummary(issue)}
          </h3>

          <div className="detail-chips">
            <span className="chip chip-status">{STATUS_LABELS[getIssueStatus(issue)]}</span>
            <span
              className="chip"
              style={{ background: PRIORITY_COLORS[getIssuePriority(issue)] }}
            >
              {PRIORITY_LABELS[getIssuePriority(issue)]}
            </span>
            <span className="chip chip-outline">{TYPE_LABELS[getIssueType(issue)]}</span>
          </div>

          <hr className="divider" />

          <div className="detail-grid">
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Description">{getIssueDescription(issue) || '—'}</Field>
            </div>
            <Field label="Project">{projectName || '—'}</Field>
            <Field label="Created">{formatDate(getIssueCreatedDate(issue))}</Field>
            <Field label="Last Updated">
              {getIssueUpdatedDate(issue) ? formatDate(getIssueUpdatedDate(issue)) : '—'}
            </Field>
            <Field label="Assignee">
              <span className="issue-card-assignee" style={{ gap: 8 }}>
                {assigneeImg ? (
                  <img className="avatar" src={assigneeImg} alt={assigneeName} />
                ) : (
                  <span className="avatar">{assigneeName?.[0]}</span>
                )}
                {assigneeName || '—'}
              </span>
            </Field>
            <Field label="Story Point">{getIssueStoryPoint(issue) || '—'}</Field>
            <Field label="Sprint">{getIssueSprint(issue) || '—'}</Field>
            <div style={{ gridColumn: '1 / -1' }}>
              <Field label="Tags">
                {getIssueTags(issue).length ? (
                  <span className="detail-chips" style={{ margin: 0 }}>
                    {getIssueTags(issue).map((t) => (
                      <span key={t} className="chip chip-outline">{t}</span>
                    ))}
                  </span>
                ) : (
                  '—'
                )}
              </Field>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default IssueDetail;
