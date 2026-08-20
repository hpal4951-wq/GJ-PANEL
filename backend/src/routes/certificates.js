const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const certc = require('../controllers/certificateController');

router.use(authenticate, authorizeAdmin);
router.get('/', certc.getCertificates);
router.get('/verify/:certificateId', certc.verifyCertificate);
router.get('/:id', certc.getCertificate);
router.patch('/:id/revoke', certc.revokeCertificate);
router.delete('/:id', certc.deleteCertificate);

module.exports = router;
