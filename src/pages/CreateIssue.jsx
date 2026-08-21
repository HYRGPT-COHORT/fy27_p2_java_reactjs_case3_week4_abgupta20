import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import OwnerSidebar from '../components/OwnerSidebar';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../api/projectService';
import { userService } from '../api/userService';
import { issueService } from '../api/issueService';
import {
  getUserId,
  getUserName,
  getProjectId,
  getProjectName,
} from '../utils/models';
import {
  hasNoSpecialChars,
  isNotBlank,
  isPrime,
} from '../utils/validators';
import { PRIORITY_OPTIONS, STATUS_OPTIONS, TYPE } from '../constants/enums';

const CreateIssue = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [serverError, setServerError] = useState('');

  const defaults = {
    summary: '',
    projectId: '',
    description: '',
    priority: '',
    status: 'TODO',
    assigneeId: '',
    tags: '',
    storyPoint: '',
    sprint: '',
  };

// set the form up with empty defaults

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm({ mode: 'onChange', defaultValues: defaults });

  useEffect(() => {
    const userId = getUserId(user);
    projectService
      .getProjectsByUser(userId)
      .then((data) => setProjects(Array.isArray(data) ? data : []))
      .catch(() => setProjects([]));
    userService
      .getUsers()
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setUsers([]));
  }, [user]);

  // build the payload and send the new issue to the server
  const onSubmit = async (data) => {
    setServerError('');
    try {
      await issueService.createIssue({
        summary: data.summary.trim(),
        project: Number(data.projectId),
        description: data.description.trim(),
        priority: data.priority,
        assignee: Number(data.assigneeId),
        createdBy: Number(getUserId(user)),
        tags: data.tags.trim(),
        storyPoint: Number(data.storyPoint),
        sprint: data.sprint.trim(),
        status: data.status,
        type: TYPE.TASK,
      });
      navigate('/owner', { replace: true });
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Could not create issue. Please try again.',
      );
    }
  };
  
  return (
    <AppLayout sidebar={<OwnerSidebar />} title="Issue Tracking System">
      <div className="panel panel-narrow">
        <h2 className="panel-title">Create Issue</h2>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="ci-summary">Summary</label>
            <input
              id="ci-summary"
              className={`form-input${errors.summary ? ' invalid' : ''}`}
              {...register('summary', {
                validate: {
                  required: (v) => isNotBlank(v) || 'Summary is required',
                  minLen: (v) => v.trim().length >= 5 || 'Min 5 characters',
                  maxLen: (v) => v.trim().length <= 100 || 'Max 100 characters',
                  chars: (v) =>
                    hasNoSpecialChars(v) || 'Only letters, numbers and ( . , ! ) allowed',
                },
              })}
            />
            <span className="form-error">{errors.summary?.message}</span>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="ci-project">Project</label>
              <select
                id="ci-project"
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
              <label className="form-label" htmlFor="ci-priority">Priority</label>
              <select
                id="ci-priority"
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
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="ci-status">Status</label>
            <select
              id="ci-status"
              className={`form-select${errors.status ? ' invalid' : ''}`}
              {...register('status', { required: 'Status is required' })}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={String(s.value)}>
                  {s.label}
                </option>
              ))}
            </select>
            <span className="form-error">{errors.status?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="ci-assignee">Assignee</label>
            <select
              id="ci-assignee"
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
            <label className="form-label" htmlFor="ci-description">Description</label>
            <textarea
              id="ci-description"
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
            <label className="form-label" htmlFor="ci-tags">Tags (comma-separated)</label>
            <input
              id="ci-tags"
              className="form-input"
              placeholder="frontend, urgent, api"
              {...register('tags')}
            />
            <span className="form-error"></span>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="ci-story">Story Point (prime)</label>
              <input
                id="ci-story"
                type="number"
                className={`form-input${errors.storyPoint ? ' invalid' : ''}`}
                {...register('storyPoint', {
                  required: 'Story point is required',
                  validate: (v) => isPrime(v) || 'Must be a prime number',
                })}
              />
              <span className="form-error">{errors.storyPoint?.message}</span>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="ci-sprint">Sprint</label>
              <input
                id="ci-sprint"
                className={`form-input${errors.sprint ? ' invalid' : ''}`}
                placeholder="e.g. Sprint 1"
                {...register('sprint', { required: 'Sprint is required' })}
              />
              <span className="form-error">{errors.sprint?.message}</span>
            </div>
          </div>

          <div className="form-actions end">
            <button type="button" className="btn btn-outline" onClick={() => reset(defaults)}>
              Reset
            </button>
            <button type="submit" className="btn btn-primary" disabled={!isValid || isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default CreateIssue;
