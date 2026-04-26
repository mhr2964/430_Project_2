import { useState } from 'react';
import PasswordChange from './PasswordChange.jsx';

/**
 * Account management page rendered by React.
 * Handles premium toggle (proof-of-concept subscription flow)
 * and delegates password changes to the PasswordChange component.
 */
const AccountPanel = ({ user: initialUser }) => {
  const [user, setUser] = useState(initialUser);
  const [toggling, setToggling] = useState(false);
  const [message, setMessage] = useState('');

  /** Toggles premium status on the server and refreshes local state. */
  const togglePremium = async () => {
    setToggling(true);
    setMessage('');

    const res = await fetch('/togglePremium', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    const data = await res.json();
    setToggling(false);

    if (res.ok) {
      setUser((prev) => ({ ...prev, premium: data.premium }));
      setMessage(data.premium ? 'Premium activated!' : 'Premium cancelled.');
    }
  };

  return (
    <div className="account-layout">
      <header className="app-header">
        <a href="/app" className="nav-brand">JobTrack</a>
        <nav className="app-nav">
          <a href="/app" className="nav-link">Dashboard</a>
          <form action="/logout" method="POST" style={{ display: 'inline' }}>
            <button type="submit" className="btn btn-ghost btn-sm">Log out</button>
          </form>
        </nav>
      </header>

      <main className="account-main">
        <h1>Account</h1>

        <section className="account-section">
          <h2>Profile</h2>
          <p><strong>Username:</strong> {user.username}</p>
          <p><strong>Plan:</strong> {user.premium ? '⭐ Premium' : 'Free'}</p>
        </section>

        <section className="account-section">
          <h2>Premium Plan</h2>
          {user.premium ? (
            <div>
              <p>You have Premium — enjoy unlimited applications and monthly analytics.</p>
              <button
                type="button"
                onClick={togglePremium}
                disabled={toggling}
                className="btn btn-ghost"
                style={{ marginTop: '12px' }}
              >
                {toggling ? 'Updating…' : 'Cancel Premium'}
              </button>
            </div>
          ) : (
            <div>
              <p>Upgrade for <strong>unlimited applications</strong> and <strong>monthly activity charts</strong>.</p>
              <p className="premium-price">$4.99 / month</p>
              <button
                type="button"
                onClick={togglePremium}
                disabled={toggling}
                className="btn btn-premium"
              >
                {toggling ? 'Activating…' : '⭐ Upgrade to Premium'}
              </button>
            </div>
          )}
          {message && (
            <p className="success-msg" style={{ marginTop: '12px' }}>{message}</p>
          )}
        </section>

        <section className="account-section">
          <h2>Change Password</h2>
          <PasswordChange />
        </section>
      </main>
    </div>
  );
};

export default AccountPanel;
