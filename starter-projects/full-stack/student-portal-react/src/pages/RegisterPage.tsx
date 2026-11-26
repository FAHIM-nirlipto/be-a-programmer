import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { authApi } from '../api/endpoints';
import { ApiError } from '../api/http';

export function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // Same rule as the server (password >= 8 chars) - checked here for instant feedback.
    const local: Record<string, string> = {};
    if (!username.trim()) local.username = 'Username is required.';
    if (password.length < 8) local.password = 'Password must be at least 8 characters.';
    setErrors(local);
    if (Object.keys(local).length > 0) return;

    setSubmitting(true);
    try {
      await authApi.register({ username: username.trim(), password });
      navigate('/login', { state: { message: 'Account created. You can sign in now.' } });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors({ ...err.fieldErrors, form: err.status === 409 ? 'That username is taken.' : err.message });
      } else {
        setErrors({ form: 'Registration failed.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Create an account</h1>
      {errors.form && (
        <p className="alert alert-error" role="alert">
          {errors.form}
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          {errors.username && <span className="field-error">{errors.username}</span>}
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Creating...' : 'Register'}
        </button>
      </form>
      <p className="muted">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}
