const User = require('../models/User.js');

/** Renders the login page (also serves as the root landing for logged-out users). */
const loginPage = (req, res) => res.render('login', { title: 'Log In — JobTrack' });

/** Renders the signup page. */
const signupPage = (req, res) => res.render('signup', { title: 'Sign Up — JobTrack' });

/** Renders the main app shell; React takes over from here. */
const appPage = (req, res) => res.render('app', {
  title: 'Dashboard — JobTrack',
  user: req.session.account,
});

/** Renders the account management page. */
const accountPage = (req, res) => res.render('account', {
  title: 'Account — JobTrack',
  user: req.session.account,
});

/** Authenticates a user and creates a session. */
const login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = await User.authenticate(username, password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  req.session.account = User.toAPI(user);
  return res.json({ redirect: '/app' });
};

/** Creates a new user account and logs them in. */
const signup = async (req, res) => {
  const { username, password, password2 } = req.body;
  if (!username || !password || !password2) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (password !== password2) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    const user = await User.create({ username, password });
    req.session.account = User.toAPI(user);
    return res.json({ redirect: '/app' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Username already taken.' });
    }
    throw err;
  }
};

/** Destroys the session and redirects to login. */
const logout = (req, res) => {
  req.session.destroy();
  return res.redirect('/login');
};

/** Verifies the current password, then sets a new one. */
const changePassword = async (req, res) => {
  const { currentPassword, newPassword, newPassword2 } = req.body;
  if (!currentPassword || !newPassword || !newPassword2) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (newPassword !== newPassword2) {
    return res.status(400).json({ error: 'New passwords do not match.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  const user = await User.authenticate(req.session.account.username, currentPassword);
  if (!user) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();
  return res.json({ message: 'Password changed successfully.' });
};

/**
 * Toggles the premium flag on the user's account and refreshes the session.
 * Acts as a proof-of-concept for a subscription upgrade flow.
 */
const togglePremium = async (req, res) => {
  const user = await User.findById(req.session.account._id).exec();
  if (!user) return res.status(404).json({ error: 'User not found.' });

  user.premium = !user.premium;
  await user.save();
  req.session.account = User.toAPI(user);
  return res.json({ premium: user.premium });
};

module.exports = {
  loginPage,
  signupPage,
  appPage,
  accountPage,
  login,
  signup,
  logout,
  changePassword,
  togglePremium,
};
