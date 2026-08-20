const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const cc = require('../controllers/courseController');

router.use(authenticate, authorizeAdmin);
router.get('/', cc.getCourses);
router.get('/:id', cc.getCourse);
router.post('/', cc.createCourse);
router.put('/:id', cc.updateCourse);
router.delete('/:id', cc.deleteCourse);
router.patch('/:id/toggle-publish', cc.togglePublish);

module.exports = router;
