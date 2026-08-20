const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const ic = require('../controllers/internshipController');

router.use(authenticate, authorizeAdmin);
router.get('/', ic.getInternships);
router.get('/:id', ic.getInternship);
router.post('/', ic.createInternship);
router.put('/:id', ic.updateInternship);
router.delete('/:id', ic.deleteInternship);
router.patch('/:id/toggle-publish', ic.togglePublish);

module.exports = router;
