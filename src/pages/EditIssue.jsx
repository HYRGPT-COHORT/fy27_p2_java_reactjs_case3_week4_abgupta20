import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import OwnerSidebar from '../components/OwnerSidebar';
import { issueService } from '../api/issueService';
import { projectService } from '../api/projectService';
import { userService } from '../api/userService';
import { useAuth } from '../context/AuthContext';
import {
  getUserId,
  getUserName,
  getProjectId,
  getProjectName,
  getIssueSummary,
  getIssueDescription,
  getIssueStatus,
  getIssuePriority,
  getIssueType,
  getIssueAssigneeId,
  getIssueProjectId,
  getIssueCreatedBy,
  getIssueSprint,
  getIssueStoryPoint,
  getIssueTags,
} from '../utils/models';
import {
  PRIORITY_OPTIONS,
  TYPE_OPTIONS,
  STATUS_OPTIONS,
} from '../constants/enums';

// form for editing an issue that already exists
const EditIssue = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState('');
  const [initial, setInitial] = useState(null);
  const [createdBy, setCreatedBy] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm({ mode: 'onChange' });

  // load the issue and the dropdown lists then fill the form
  useEffect(() => {
    Promise.all([
      issueService.getIssue(id),
      projectService.getProjectsByUser(getUserId(user)).catch(() => []),
      userService.getUsers().catch(() => []),
    ])
      .then(([issue, projectList, userList]) => {
        setProjects(Array.isArray(projectList) ? projectList : []);
        setUsers(Array.isArray(userList) ? userList : []);
        setCreatedBy(getIssueCreatedBy(issue) ?? null);
        const values = {
          summary: getIssueSummary(issue),
          projectId: String(getIssueProjectId(issue) ?? ''),
          type: getIssueType(issue),
          priority: getIssuePriority(issue),
          description: getIssueDescription(issue),
          assigneeId: String(getIssueAssigneeId(issue) ?? ''),
          sprint: String(getIssueSprint(issue) ?? ''),
          status: getIssueStatus(issue),
          tags: getIssueTags(issue).join(', '),
          storyPoint: String(getIssueStoryPoint(issue) ?? ''),
        };
        setInitial(values);
        reset(values);
      })
      .catch(() => setServerError('Could not load issue.'))
      .finally(() => setLoading(false));
  }, [id, user, reset]);

  // send the edited issue back to the server
  const onSubmit = async (data) => {
    setServerError('');
    try {
      await issueService.updateIssue(id, {
        summary: data.summary.trim(),
        project: Number(data.projectId),
        type: data.type,
        priority: data.priority,
        description: data.description.trim(),
        assignee: Number(data.assigneeId),
        createdBy: createdBy != null ? Number(createdBy) : undefined,
        sprint: data.sprint.trim(),
        status: data.status,
        tags: data.tags.trim(),
        storyPoint: Number(data.storyPoint),
      });
      navigate(`/owner/issues/${id}`, { replace: true });
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Could not update issue. Please try again.',
      );
    }
  };

  if (loading) {
    return (
      <AppLayout sidebar={<OwnerSidebar />} title="Edit Issue">
        <div className="loading-center">Loading…</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout sidebar={<OwnerSidebar />} title="Edit Issue">
      <div className="panel panel-narrow">
        <h2 className="panel-title">Edit Issue</h2>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="ei-summary">Summary</label>
            <input
              id="ei-summary"
              className={`form-input${errors.summary ? ' invalid' : ''}`}
              {...register('summary', {
                required: 'Summary is required',
                minLength: { value: 5, message: 'Min 5 characters' },
                maxLength: { value: 100, message: 'Max 100 characters' },
              })}
            />
            <span className="form-error">{errors.summary?.message}</span>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="ei-project">Project</label>
              <select
                id="ei-project"
                className={`form-select${errors.projectId ? ' invalid' : ''}`}
                {...register('projectId', { required: 'Project is required' })}
              >
                <option value="" disabled>Select project</option>
                {projects.map((p) => (
                  <option key={getProjectId(p)} value={String(getProjectId(p))}>
                    {getProjectName(p)}
                  </option>
                ))}
              </select>
              <span className="form-error">{errors.projectId?.message}</span>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="ei-type">Type</label>
              <select
                id="ei-type"
                className={`form-select${errors.type ? ' invalid' : ''}`}
                {...register('type', { required: 'Type is required' })}
              >
                <option value="" disabled>Select type</option>
                {TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={String(t.value)}>
                    {t.label}
                  </option>
                ))}
              </select>
              <span className="form-error">{errors.type?.message}</span>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="ei-priority">Priority</label>
              <select
                id="ei-priority"
                className={`form-select${errors.priority ? ' invalid' : ''}`}
                {...register('priority', { required: 'Priority is required' })}
              >
                <option value="" disabled>Select priority</option>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p.value} value={String(p.value)}>
                    {p.label}
                  </option>
                ))}
              </select>
              <span className="form-error">{errors.priority?.message}</span>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="ei-status">Status</label>
              <select
                id="ei-status"
                className={`form-select${errors.status ? ' invalid' : ''}`}
                {...register('status', { required: 'Status is required' })}
              >
                <option value="" disabled>Select status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={String(s.value)}>
                    {s.label}
                  </option>
                ))}
              </select>
              <span className="form-error">{errors.status?.message}</span>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="ei-assignee">Assignee</label>
            <select
              id="ei-assignee"
              className={`form-select${errors.assigneeId ? ' invalid' : ''}`}
              {...register('assigneeId', { required: 'Assignee is required' })}
            >
              <option value="" disabled>Select assignee</option>
              {users.map((u) => (
                <option key={getUserId(u)} value={String(getUserId(u))}>
                  {getUserName(u)}
                </option>
              ))}
            </select>
            <span className="form-error">{errors.assigneeId?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="ei-description">Description</label>
            <textarea
              id="ei-description"
              className={`form-textarea${errors.description ? ' invalid' : ''}`}
              rows={3}
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 10, message: 'Min 10 characters' },
                maxLength: { value: 500, message: 'Max 500 characters' },
              })}
            />
            <span className="form-error">{errors.description?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="ei-tags">Tags (comma-separated, optional)</label>
            <input
              id="ei-tags"
              className="form-input"
              {...register('tags')}
            />
            <span className="form-error"></span>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="ei-story">Story Point</label>
              <input
                id="ei-story"
                type="number"
                className={`form-input${errors.storyPoint ? ' invalid' : ''}`}
                {...register('storyPoint', {
                  required: 'Story point is required',
                  validate: (v) => Number(v) > 0 || 'Must be a positive number',
                })}
              />
              <span className="form-error">{errors.storyPoint?.message}</span>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="ei-sprint">Sprint</label>
              <input
                id="ei-sprint"
                className={`form-input${errors.sprint ? ' invalid' : ''}`}
                placeholder="e.g. Sprint 1"
                {...register('sprint', { required: 'Sprint is required' })}
              />
              <span className="form-error">{errors.sprint?.message}</span>
            </div>
          </div>

          <div className="form-actions end">
            <button type="button" className="btn btn-outline" onClick={() => reset(initial)}>
              Reset
            </button>
            <button type="submit" className="btn btn-primary" disabled={!isValid || isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default EditIssue;
