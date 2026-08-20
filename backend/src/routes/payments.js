const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const pc = require('../controllers/paymentController');

router.use(authenticate, authorizeAdmin);
router.get('/', pc.getPayments);
router.get('/analytics', pc.getPaymentAnalytics);
router.get('/:id', pc.getPayment);
router.patch('/:id/status', pc.updateStatus);
router.delete('/:id', pc.deletePayment);

module.exports = router;
