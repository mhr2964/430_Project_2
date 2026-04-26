import { useState } from 'react';
import StatusBadge from './StatusBadge.jsx';

/** Displays a single job application's details with edit and delete actions. */
const ApplicationCard = ({ app, onEdit, onDelete }) => {
  const [deleting, setDeleting] = useState(false);

  /** Confirms then posts a delete request; calls onDelete prop on success. */
  const handleDelete = async () => {
    if (!window.confirm(`Delete application to ${app.company}?`)) return;
    setDeleting(true);

    const res = await fetch('/deleteApplication', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: app._id }),
    });

    if (res.ok) {
      onDelete(app._id);
    } else {
      setDeleting(false);
    }
  };

  return (
    <div className="app-card">
      <div className="app-card-header">
        <div>
          <h3 className="app-card-company">{app.company}</h3>
          <p className="app-card-role">{app.role}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="app-card-meta">
        {app.location && <span>📍 {app.location}</span>}
        {app.salaryRange && <span>💰 {app.salaryRange}</span>}
        {app.dateApplied && (
          <span>📅 {new Date(app.dateApplied).toLocaleDateString()}</span>
        )}
      </div>

      {app.notes && <p className="app-card-notes">{app.notes}</p>}

      <div className="app-card-actions">
        {app.jobUrl && (
          <a
            href={app.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            View Job
          </a>
        )}
        <button type="button" onClick={() => onEdit(app)} className="btn btn-ghost btn-sm">
          Edit
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="btn btn-danger btn-sm"
        >
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </div>
  );
};

export default ApplicationCard;
