import { createRoot } from 'react-dom/client';
import App from './components/App.jsx';
import AccountPanel from './components/AccountPanel.jsx';

const appEl = document.getElementById('app');
const accountEl = document.getElementById('account-app');

if (appEl) {
  createRoot(appEl).render(<App user={window.__USER__} />);
}

if (accountEl) {
  createRoot(accountEl).render(<AccountPanel user={window.__USER__} />);
}
