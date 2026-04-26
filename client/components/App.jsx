import { useState, useEffect } from 'react';
import ApplicationList from './ApplicationList.jsx';
import ApplicationForm from './ApplicationForm.jsx';
import StatsPanel from './StatsPanel.jsx';
import FilterBar from './FilterBar.jsx';

/**
 * Root component for the dashboard.
 * Owns all application state and coordinates between child components.
 */
const App = ({ user }) => {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'add' | 'edit'
  const [editingApp, setEditingApp] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const load = async () => {
      try {
        const [appsRes, statsRes] = await Promise.all([
          fetch('/getApplications', { signal }),
          fetch('/getStats', { signal }),
        ]);

        if (appsRes.ok) {
          const data = await appsRes.json();
          setApplications(data.applications);
        }
        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats(data);
        }
      } catch (e) {
        if (e.name !== 'AbortError') setError('Failed to load applications.');
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => controller.abort();
  }, []);

  /** Re-fetches stats after any create/update/delete. */
  const refreshStats = async () => {
    const res = await fetch('/getStats');
    if (res.ok) {
      const data = await res.json();
      setStats(data);
    }
  };

  /** Opens the add-application form. */
  const handleAdd = () => {
    setEditingApp(null);
    setView('add');
  };

  /** Opens the edit form pre-populated with the given application. */
  const handleEdit = (app) => {
    setEditingApp(app);
    setView('edit');
  };

  /** Called by ApplicationForm on a successful save. Updates local state. */
  const handleFormSuccess = (app, isEdit) => {
    if (isEdit) {
      setApplications((prev) => prev.map((a) => (a._id === app._id ? app : a)));
    } else {
      setApplications((prev) => [app, ...prev]);
    }
    refreshStats();
    setView('list');
  };

  /** Called by ApplicationCard on a confirmed delete. Removes card from state. */
  const handleDelete = (id) => {
    setApplications((prev) => prev.filter((a) => a._id !== id));
    refreshStats();
  };

  /** Client-side filter — applies to the already-fetched list. */
  const filteredApps = applications.filter((app) => {
    const statusMatch = filterStatus === 'all' || app.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const searchMatch = !q
      || app.company.toLowerCase().includes(q)
      || app.role.toLowerCase().includes(q);
    return statusMatch && searchMatch;
  });

  return (
    <div className="app-layout">
      <header className="app-header">
        <span className="nav-brand">JobTrack</span>
        <nav className="app-nav">
          <a href="/account" className="nav-link">Account</a>
          <form action="/logout" method="POST" style={{ display: 'inline' }}>
            <button type="submit" className="btn btn-ghost btn-sm">Log out</button>
          </form>
        </nav>
      </header>

      <main className="app-main">
        {error && <div className="error-msg" style={{ marginBottom: '16px' }}>{error}</div>}

        {stats && <StatsPanel stats={stats} isPremium={user.premium} />}

        {view === 'list' && (
          <>
            <FilterBar
              filterStatus={filterStatus}
              setFilterStatus={setFilterStatus}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onAdd={handleAdd}
            />
            {loading ? (
              <p className="loading">Loading…</p>
            ) : (
              <ApplicationList
                applications={filteredApps}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )}
          </>
        )}

        {(view === 'add' || view === 'edit') && (
          <ApplicationForm
            app={editingApp}
            isEdit={view === 'edit'}
            onSuccess={handleFormSuccess}
            onCancel={() => setView('list')}
          />
        )}
      </main>
    </div>
  );
};

export default App;
