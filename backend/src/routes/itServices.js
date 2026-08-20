const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const isc = require('../controllers/itServiceController');

router.use(authenticate, authorizeAdmin);
router.get('/', isc.getServices);
router.get('/:id', isc.getService);
router.post('/', isc.createService);
router.put('/:id', isc.updateService);
router.delete('/:id', isc.deleteService);
router.patch('/:id/toggle-publish', isc.togglePublish);

module.exports = router;
