import { useState } from 'react';
import PremiumBanner from './PremiumBanner.jsx';

const STATUSES = ['applied', 'phone-screen', 'interview', 'offer', 'rejected', 'withdrawn'];

/** Returns today's date as a yyyy-mm-dd string for the date input default. */
const todayISO = () => new Date().toISOString().split('T')[0];

/** Returns an existing app's date as yyyy-mm-dd, or today if absent. */
const toDateInput = (dateStr) => (dateStr ? new Date(dateStr).toISOString().split('T')[0] : todayISO());

/**
 * Form for creating or editing a job application.
 * Calls onSuccess(application, isEdit) on a successful save.
 */
const ApplicationForm = ({ app, isEdit, onSuccess, onCancel }) => {
  const [form, setForm] = useState({
    company: app?.company || '',
    role: app?.role || '',
    status: app?.status || 'applied',
    dateApplied: toDateInput(app?.dateApplied),
    location: app?.location || '',
    salaryRange: app?.salaryRange || '',
    jobUrl: app?.jobUrl || '',
    notes: app?.notes || '',
  });
  const [error, setError] = useState('');
  const [premiumRequired, setPremiumRequired] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /** Updates a single form field by name. */
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  /** Posts the form to the appropriate endpoint and notifies parent on success. */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setPremiumRequired(false);
    setSubmitting(true);

    const url = isEdit ? '/updateApplication' : '/addApplication';
    const body = isEdit ? { ...form, id: app._id } : form;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error || 'Something went wrong.');
      if (data.premiumRequired) setPremiumRequired(true);
      return;
    }

    onSuccess(data.application, isEdit);
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h2>{isEdit ? 'Edit Application' : 'New Application'}</h2>
        <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm">← Back</button>
      </div>

      {error && <div className="error-msg" style={{ marginBottom: '16px' }}>{error}</div>}
      {premiumRequired && <PremiumBanner inline />}

      <form onSubmit={handleSubmit} className="app-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="company">Company *</label>
            <input id="company" name="company" value={form.company} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="role">Role *</label>
            <input id="role" name="role" value={form.role} onChange={handleChange} required />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="dateApplied">Date Applied</label>
            <input
              type="date"
              id="dateApplied"
              name="dateApplied"
              value={form.dateApplied}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Remote, New York, NY"
            />
          </div>
          <div className="form-group">
            <label htmlFor="salaryRange">Salary Range</label>
            <input
              id="salaryRange"
              name="salaryRange"
              value={form.salaryRange}
              onChange={handleChange}
              placeholder="e.g. $80k–$100k"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="jobUrl">Job URL</label>
          <input
            id="jobUrl"
            name="jobUrl"
            type="url"
            value={form.jobUrl}
            onChange={handleChange}
            placeholder="https://..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Recruiter name, interview notes, next steps…"
          />
        </div>

        <div className="form-actions">
          <button type="button" onClick={onCancel} className="btn btn-ghost">Cancel</button>
          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? 'Saving…' : (isEdit ? 'Save Changes' : 'Add Application')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplicationForm;
