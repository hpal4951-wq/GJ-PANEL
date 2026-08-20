const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const dc = require('../controllers/dashboardController');

router.use(authenticate, authorizeAdmin);
router.get('/overview', async (req, res) => {
  try {
    const [
      userGrowth, applicationStats, paymentStats, quizStats, courseActivity,
    ] = await Promise.all([
      dc.getUserGrowth(req, res),
      dc.getApplicationStats(req, res),
      dc.getPaymentStats(req, res),
      dc.getQuizStats(req, res),
      dc.getCourseActivity(req, res),
    ]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});
router.get('/user-growth', dc.getUserGrowth);
router.get('/applications', dc.getApplicationStats);
router.get('/payments', dc.getPaymentStats);
router.get('/quizzes', dc.getQuizStats);
router.get('/courses', dc.getCourseActivity);

module.exports = router;
