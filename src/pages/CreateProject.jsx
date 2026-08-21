import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import OwnerSidebar from '../components/OwnerSidebar';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../api/projectService';
import { userService } from '../api/userService';
import { getUserId, getUserName, isOwner } from '../utils/models';
import { hasNoSpecialChars, isNotBlank } from '../utils/validators';

// form for making a new project - name, owner, start/end dates.
// hits projectService on submit and shows an error if something goes wrong.
const CreateProject = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [owners, setOwners] = useState([]);
  const [serverError, setServerError] = useState('');

  const defaults = {
    name: '',
    ownerId: getUserId(user) ? String(getUserId(user)) : '',
    startDate: '',
    endDate: '',
  };

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isValid, isSubmitting },
  } = useForm({ mode: 'onChange', defaultValues: defaults });

  const startDate = watch('startDate');
  // load the owners for the dropdown
  useEffect(() => {
    userService
      .getUsers()
      .then((data) => {
        const ownerList = (Array.isArray(data) ? data : []).filter(isOwner);
        setOwners(ownerList);
        // a <select> can't show the default owner until its <option>s exist,
        // and the list loads async - otherwise it snaps to the first owner and
        // saves the wrong one. so once the options are in, set it back to me.
        const myId = getUserId(user);
        if (
          myId != null &&
          ownerList.some((o) => String(getUserId(o)) === String(myId))
        ) {
          setValue('ownerId', String(myId), { shouldValidate: true });
        }
      })
      .catch(() => setOwners([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

// create the project, then bounce back to the dashboard (or show the error)

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await projectService.createProject({
        projectName: data.name.trim(),
        projectOwner: Number(data.ownerId),
        startDate: data.startDate,
        endDate: data.endDate,
      });
      navigate('/owner', { replace: true });
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Could not create project. Please try again.',
      );
    }
  };

  return (
    <AppLayout sidebar={<OwnerSidebar />} title="Issue Tracking System">
      <div className="panel panel-narrow">
        <h2 className="panel-title">Create Project</h2>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="cp-name">Project Name</label>
            <input
              id="cp-name"
              className={`form-input${errors.name ? ' invalid' : ''}`}
              placeholder="Enter project name"
              {...register('name', {
                validate: {
                  required: (v) => isNotBlank(v) || 'Project name is required',
                  maxLen: (v) => v.trim().length <= 150 || 'Max 150 characters',
                  chars: (v) =>
                    hasNoSpecialChars(v) || 'Only letters, numbers and ( . , ! ) allowed',
                },
              })}
            />
            <span className="form-error">{errors.name?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="cp-owner">Project Owner</label>
            <select
              id="cp-owner"
              className={`form-select${errors.ownerId ? ' invalid' : ''}`}
              {...register('ownerId', { required: 'Project owner is required' })}
            >
              <option value="" disabled>Select owner</option>
              {owners.map((o) => (
                <option key={getUserId(o)} value={String(getUserId(o))}>
                  {getUserName(o)}
                </option>
              ))}
            </select>
            <span className="form-error">{errors.ownerId?.message}</span>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="cp-start">Project Start Date</label>
              <input
                id="cp-start"
                type="date"
                className={`form-input${errors.startDate ? ' invalid' : ''}`}
                {...register('startDate', { required: 'Start date is required' })}
              />
              <span className="form-error">{errors.startDate?.message}</span>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="cp-end">Project End Date</label>
              <input
                id="cp-end"
                type="date"
                min={startDate || undefined}
                className={`form-input${errors.endDate ? ' invalid' : ''}`}
                {...register('endDate', {
                  required: 'End date is required',
                  validate: (v) =>
                    !startDate ||
                    !v ||
                    new Date(v) >= new Date(startDate) ||
                    'End date must not be before start date',
                })}
              />
              <span className="form-error">{errors.endDate?.message}</span>
            </div>
          </div>

          <div className="form-actions center">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!isValid || isSubmitting}
            >
              {isSubmitting ? 'Creating…' : 'Create'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => reset(defaults)}>
              Reset
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};

export default CreateProject;
