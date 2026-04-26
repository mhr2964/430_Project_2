/** Maps status keys to human-readable labels. */
const STATUS_LABELS = {
  'applied': 'Applied',
  'phone-screen': 'Phone Screen',
  'interview': 'Interview',
  'offer': 'Offer',
  'rejected': 'Rejected',
  'withdrawn': 'Withdrawn',
};

/** Colored pill badge representing an application's current status. */
const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status}`}>
    {STATUS_LABELS[status] || status}
  </span>
);

export default StatusBadge;
