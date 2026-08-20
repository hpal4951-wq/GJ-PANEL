const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const dhc = require('../controllers/developerHiringController');

router.use(authenticate, authorizeAdmin);
router.get('/', dhc.getHirings);
router.get('/:id', dhc.getHiring);
router.patch('/:id/status', dhc.updateStatus);
router.delete('/:id', dhc.deleteHiring);

module.exports = router;
