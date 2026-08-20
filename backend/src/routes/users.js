const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const uc = require('../controllers/userController');

router.use(authenticate, authorizeAdmin);
router.get('/', uc.getUsers);
router.get('/:id', uc.getUser);
router.post('/', uc.createUser);
router.put('/:id', uc.updateUser);
router.delete('/:id', uc.deleteUser);
router.patch('/:id/toggle-active', uc.toggleActive);
router.patch('/:id/toggle-blocked', uc.toggleBlocked);
router.patch('/:id/change-role', uc.changeRole);

module.exports = router;
