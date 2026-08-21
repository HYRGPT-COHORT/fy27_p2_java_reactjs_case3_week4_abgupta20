import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { userService } from '../api/userService';
import {
  EMAIL_REGEX,
  PASSWORD_REGEX,
  isValidImageUrl,
  isNotBlank,
} from '../utils/validators';
import { ROLE_OPTIONS } from '../constants/enums';

// signup form - react-hook-form, validates as you go
const Signup = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      profileImage: '',
      role: '',
    },
  });

  const profileImage = watch('profileImage');
  const password = watch('password');
  // create the account, then send them to login (or show whatever went wrong)
  const onSubmit = async (data) => {
    setServerError('');
    setServerSuccess('');
    try {
      await userService.createUser({
        name: data.name.trim(),
        username: data.email.trim(),
        email: data.email.trim(),
        password: data.password,
        confirm_password: data.confirmPassword,
        confirmPassword: data.confirmPassword,
        profile: data.profileImage.trim(),
        role: data.role,
      });
      setServerSuccess('Account created! Redirecting to login…');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Could not create account. Please try again.',
      );
    }
  };

  // the actual form - name, email, password, confirm, profile pic, role
  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join the Issue Tracking System</p>

        {serverError && <div className="alert alert-error">{serverError}</div>}
        {serverSuccess && <div className="alert alert-success">{serverSuccess}</div>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="su-name">Name</label>
            <input
              id="su-name"
              className={`form-input${errors.name ? ' invalid' : ''}`}
              {...register('name', {
                validate: (v) => isNotBlank(v) || 'Name is required',
              })}
            />
            <span className="form-error">{errors.name?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="su-email">Email</label>
            <input
              id="su-email"
              type="email"
              className={`form-input${errors.email ? ' invalid' : ''}`}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: EMAIL_REGEX, message: 'Enter a valid email address' },
              })}
            />
            <span className="form-error">{errors.email?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="su-password">Password</label>
            <input
              id="su-password"
              type="password"
              className={`form-input${errors.password ? ' invalid' : ''}`}
              {...register('password', {
                required: 'Password is required',
                pattern: {
                  value: PASSWORD_REGEX,
                  message: 'Min 8 chars with upper, lower, number & special character',
                },
              })}
            />
            <span className="form-error">{errors.password?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="su-confirm">Confirm Password</label>
            <input
              id="su-confirm"
              type="password"
              className={`form-input${errors.confirmPassword ? ' invalid' : ''}`}
              {...register('confirmPassword', {
                required: 'Confirm password is required',
                validate: (v) => v === password || 'Passwords do not match',
              })}
            />
            <span className="form-error">{errors.confirmPassword?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="su-profile">Profile Image URL</label>
            <div className="form-row" style={{ alignItems: 'flex-start' }}>
              <input
                id="su-profile"
                className={`form-input${errors.profileImage ? ' invalid' : ''}`}
                {...register('profileImage', {
                  required: 'Profile image URL is required',
                  validate: (v) => isValidImageUrl(v) || 'Enter a valid image URL',
                })}
              />
              {isValidImageUrl(profileImage) ? (
                <img className="avatar lg" src={profileImage} alt="preview" style={{ flex: '0 0 auto' }} />
              ) : (
                <span className="avatar lg" style={{ flex: '0 0 auto' }} />
              )}
            </div>
            <span className="form-error">{errors.profileImage?.message}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="su-role">Role</label>
            <select
              id="su-role"
              className={`form-select${errors.role ? ' invalid' : ''}`}
              defaultValue=""
              {...register('role', { required: 'Role is required' })}
            >
              <option value="" disabled>Select role</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <span className="form-error">{errors.role?.message}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? 'Creating…' : 'Sign up'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <RouterLink className="link" to="/login">
            Login
          </RouterLink>
        </p>
      </div>
    </div>
  );
};

export default Signup;
