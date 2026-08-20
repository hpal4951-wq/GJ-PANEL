const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const ac = require('../controllers/applicationController');

router.use(authenticate, authorizeAdmin);
router.get('/', ac.getApplications);
router.get('/:id', ac.getApplication);
router.patch('/:id/status', ac.updateStatus);
router.delete('/:id', ac.deleteApplication);

module.exports = router;
