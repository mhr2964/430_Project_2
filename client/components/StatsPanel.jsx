import PremiumBanner from './PremiumBanner.jsx';

/** Color per status for the breakdown dots. */
const STATUS_COLORS = {
  'applied': '#3b82f6',
  'phone-screen': '#a855f7',
  'interview': '#f59e0b',
  'offer': '#22c55e',
  'rejected': '#ef4444',
  'withdrawn': '#94a3b8',
};

/**
 * Summary panel at the top of the dashboard.
 * Shows total count and per-status breakdown.
 * Monthly activity chart is premium-only.
 */
const StatsPanel = ({ stats, isPremium }) => {
  const { statusCounts, total, monthlyData } = stats;

  const maxMonthlyCount = monthlyData
    ? Math.max(...monthlyData.map((m) => m.count), 1)
    : 1;

  return (
    <div className="stats-panel">
      <div className="stats-summary">
        <div className="stat-total">
          <span className="stat-number">{total}</span>
          <span className="stat-label">Applications</span>
        </div>
        <div className="stat-breakdown">
          {statusCounts.map((s) => (
            <div key={s._id} className="stat-item">
              <span className="stat-dot" style={{ background: STATUS_COLORS[s._id] }} />
              <span>{s._id.replace('-', ' ')}: {s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {!isPremium && <PremiumBanner />}

      {isPremium && monthlyData && monthlyData.length > 0 && (
        <div className="monthly-breakdown">
          <h4>Monthly Activity</h4>
          <div className="monthly-bars">
            {monthlyData.map((m) => (
              <div key={`${m._id.year}-${m._id.month}`} className="monthly-bar-item">
                <div
                  className="monthly-bar"
                  style={{ height: `${(m.count / maxMonthlyCount) * 60}px` }}
                />
                <span className="monthly-label">{m._id.month}/{String(m._id.year).slice(2)}</span>
                <span className="monthly-count">{m.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsPanel;
