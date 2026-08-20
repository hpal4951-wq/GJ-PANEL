const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const dc = require('../controllers/dashboardController');

router.use(authenticate, authorizeAdmin);
router.get('/stats', dc.getDashboardStats);
router.get('/user-growth', dc.getUserGrowth);
router.get('/applications', dc.getApplicationStats);
router.get('/payments', dc.getPaymentStats);
router.get('/quizzes', dc.getQuizStats);
router.get('/courses', dc.getCourseActivity);
router.get('/recent-users', dc.getRecentUsers);
router.get('/recent-applications', dc.getRecentApplications);
router.get('/recent-payments', dc.getRecentPayments);
router.get('/recent-activities', dc.getRecentActivities);

module.exports = router;
