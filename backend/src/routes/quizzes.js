const router = require('express').Router();
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const qc = require('../controllers/quizController');

router.use(authenticate, authorizeAdmin);
router.get('/', qc.getQuizzes);
router.get('/attempts', qc.getQuizAttempts);
router.get('/:id', qc.getQuiz);
router.post('/', qc.createQuiz);
router.put('/:id', qc.updateQuiz);
router.delete('/:id', qc.deleteQuiz);
router.patch('/:id/toggle-active', qc.toggleActive);

module.exports = router;
