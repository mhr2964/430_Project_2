const express = require('express');
const accountController = require('./controllers/account.js');
const applicationsController = require('./controllers/applications.js');
const { requireLogin, requireLogout } = require('./middleware/auth.js');
const asyncHandler = require('./middleware/asyncHandler.js');

const router = express.Router();

// --- Page routes ---
router.get('/', requireLogout, accountController.loginPage);
router.get('/login', requireLogout, accountController.loginPage);
router.get('/signup', requireLogout, accountController.signupPage);
router.get('/app', requireLogin, accountController.appPage);
router.get('/account', requireLogin, accountController.accountPage);

// --- Auth endpoints ---
router.post('/login', requireLogout, asyncHandler(accountController.login));
router.post('/signup', requireLogout, asyncHandler(accountController.signup));
router.post('/logout', requireLogin, accountController.logout);
router.post('/changePassword', requireLogin, asyncHandler(accountController.changePassword));
router.post('/togglePremium', requireLogin, asyncHandler(accountController.togglePremium));

// --- Application endpoints ---
router.get('/getApplications', requireLogin, asyncHandler(applicationsController.getApplications));
router.post('/addApplication', requireLogin, asyncHandler(applicationsController.addApplication));
router.post('/updateApplication', requireLogin, asyncHandler(applicationsController.updateApplication));
router.post('/deleteApplication', requireLogin, asyncHandler(applicationsController.deleteApplication));
router.get('/getStats', requireLogin, asyncHandler(applicationsController.getStats));

// --- 404 catch-all (must be last) ---
router.get('*', (req, res) => res.status(404).render('404', { title: 'Page Not Found — JobTrack' }));

module.exports = router;
