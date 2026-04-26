/** Blocks unauthenticated requests — redirects to /login. */
const requireLogin = (req, res, next) => {
  if (!req.session.account) return res.redirect('/login');
  return next();
};

/** Blocks authenticated requests — redirects logged-in users to /app. */
const requireLogout = (req, res, next) => {
  if (req.session.account) return res.redirect('/app');
  return next();
};

module.exports = { requireLogin, requireLogout };
