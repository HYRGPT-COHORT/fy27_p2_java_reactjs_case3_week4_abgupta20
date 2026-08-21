import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { userService } from '../api/userService';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/validators';
import { isOwner } from '../utils/models';
import { ROLE_OPTIONS } from '../constants/enums';

// plain controlled inputs here (no react-hook-form), validates as you type
const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  // you type email, password and role in the login form and it is stored in values state.
  const [values, setValues] = useState({ email: '', password: '', role: '' });
  const [touched, setTouched] = useState({ email: false, password: false, role: false });
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  //validated live
  const errors = {
    email: !values.email
      ? 'Email is required'
      : !isValidEmail(values.email)
        ? 'Enter a valid email address'
        : '',
    password: !values.password ? 'Password is required' : '',
    role: !values.role ? 'Role is required' : '',
  };

  const isValid = !errors.email && !errors.password && !errors.role;
  // update whichever field you're typing in, and clear the old server error
  const handleChange = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setServerError('');
  };
 
  const handleBlur = (field) => () =>
    setTouched((t) => ({ ...t, [field]: true }));

  //on submit it calls userservice login that call through axious to the backend which returns the user.

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true, role: true });
    if (!isValid) return;

    setSubmitting(true);
    setServerError('');
    try {
      const res = await userService.login({
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });
      const userData = res?.user ?? res;
      const token = res?.token ?? res?.accessToken;
      if (!userData) throw new Error('Invalid response from server');
      login(userData, token);
      navigate(isOwner(userData) ? '/owner' : '/assignee', { replace: true });
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Invalid email or password',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h1 className="auth-title">Issue Tracking System</h1>
        <p className="auth-subtitle">Sign in to continue</p>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className={`form-input${touched.email && errors.email ? ' invalid' : ''}`}
              value={values.email}
              onChange={handleChange('email')}
              onBlur={handleBlur('email')}
              autoComplete="email"
            />
            <span className="form-error">{touched.email ? errors.email : ''}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-password">Password</label>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input${touched.password && errors.password ? ' invalid' : ''}`}
                value={values.password}
                onChange={handleChange('password')}
                onBlur={handleBlur('password')}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="toggle password visibility"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <span className="form-error">{touched.password ? errors.password : ''}</span>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-role">Role</label>
            <select
              id="login-role"
              className={`form-select${touched.role && errors.role ? ' invalid' : ''}`}
              value={values.role}
              onChange={handleChange('role')}
              onBlur={handleBlur('role')}
            >
              <option value="" disabled>Select role</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <span className="form-error">{touched.role ? errors.role : ''}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={!isValid || submitting}
          >
            {submitting ? 'Signing in…' : 'Login'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <RouterLink className="link" to="/signup">
            Sign up
          </RouterLink>
        </p>
      </div>
    </div>
  );
};

export default Login;
