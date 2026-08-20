const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const ai = require('../controllers/aiInterviewController');

router.use(authenticate, authorizeAdmin);
router.get('/', ai.getInterviews);
router.get('/:id', ai.getInterview);
router.put('/:id', ai.updateInterview);
router.delete('/:id', ai.deleteInterview);

module.exports = router;
