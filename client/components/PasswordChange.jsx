import { useState } from 'react';

/** Form component for changing the current user's password. */
const PasswordChange = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', newPassword2: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /** Updates a single form field by name. */
  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  /** Posts to /changePassword and displays the result message. */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    const res = await fetch('/changePassword', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error);
      return;
    }
    setSuccess(data.message);
    setForm({ currentPassword: '', newPassword: '', newPassword2: '' });
  };

  return (
    <form onSubmit={handleSubmit} className="app-form">
      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      <div className="form-group">
        <label htmlFor="currentPassword">Current Password</label>
        <input
          type="password"
          id="currentPassword"
          name="currentPassword"
          value={form.currentPassword}
          onChange={handleChange}
          required
          autoComplete="current-password"
        />
      </div>
      <div className="form-group">
        <label htmlFor="newPassword">New Password</label>
        <input
          type="password"
          id="newPassword"
          name="newPassword"
          value={form.newPassword}
          onChange={handleChange}
          required
          autoComplete="new-password"
        />
      </div>
      <div className="form-group">
        <label htmlFor="newPassword2">Confirm New Password</label>
        <input
          type="password"
          id="newPassword2"
          name="newPassword2"
          value={form.newPassword2}
          onChange={handleChange}
          required
          autoComplete="new-password"
        />
      </div>
      <div>
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? 'Changing…' : 'Change Password'}
        </button>
      </div>
    </form>
  );
};

export default PasswordChange;
