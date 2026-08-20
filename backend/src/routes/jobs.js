const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const jc = require('../controllers/jobController');

router.use(authenticate, authorizeAdmin);
router.get('/', jc.getJobs);
router.get('/:id', jc.getJob);
router.post('/', jc.createJob);
router.put('/:id', jc.updateJob);
router.delete('/:id', jc.deleteJob);
router.patch('/:id/toggle-publish', jc.togglePublish);

module.exports = router;
