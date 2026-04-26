import ApplicationCard from './ApplicationCard.jsx';

/** Renders the list of application cards, or an empty state when there are none. */
const ApplicationList = ({ applications, onEdit, onDelete }) => {
  if (applications.length === 0) {
    return (
      <div className="empty-state">
        <p>No applications found.</p>
        <p className="empty-sub">Add your first application to get started.</p>
      </div>
    );
  }

  return (
    <div className="app-list">
      {applications.map((app) => (
        <ApplicationCard key={app._id} app={app} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
};

export default ApplicationList;
