const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const contactc = require('../controllers/contactController');

router.use(authenticate, authorizeAdmin);
router.get('/', contactc.getMessages);
router.get('/:id', contactc.getMessage);
router.patch('/:id/read', contactc.markAsRead);
router.patch('/:id/resolve', contactc.markAsResolved);
router.delete('/:id', contactc.deleteMessage);

module.exports = router;
