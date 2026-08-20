const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

exports.getQuizzes = async (req, res) => {
  try {
    const { search, category, isActive, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ title: { $regex: search, $options: 'i' } }, { category: { $regex: search, $options: 'i' } }];
    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const total = await Quiz.countDocuments(query);
    const quizzes = await Quiz.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    res.json({ quizzes, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch quizzes' }); }
};

exports.getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (error) { res.status(500).json({ message: 'Failed to fetch quiz' }); }
};

exports.createQuiz = async (req, res) => {
  try {
    const { title, description, category, questions, timeLimit, passingScore } = req.body;
    if (!title || !category || !questions || !timeLimit || passingScore === undefined) {
      return res.status(400).json({ message: 'Title, category, questions, timeLimit, and passingScore are required' });
    }
    const quiz = await Quiz.create({ title, description, category, questions, timeLimit, passingScore });
    res.status(201).json({ message: 'Quiz created', quiz });
  } catch (error) { res.status(500).json({ message: 'Failed to create quiz' }); }
};

exports.updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    Object.assign(quiz, req.body);
    await quiz.save();
    res.json({ message: 'Quiz updated', quiz });
  } catch (error) { res.status(500).json({ message: 'Failed to update quiz' }); }
};

exports.deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json({ message: 'Quiz deleted' });
  } catch (error) { res.status(500).json({ message: 'Failed to delete quiz' }); }
};

exports.toggleActive = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    quiz.isActive = !quiz.isActive;
    await quiz.save();
    res.json({ message: `Quiz ${quiz.isActive ? 'activated' : 'deactivated'}`, quiz });
  } catch (error) { res.status(500).json({ message: 'Failed to update status' }); }
};

exports.getQuizAttempts = async (req, res) => {
  try {
    const { quizId, userId, page = 1, limit = 20 } = req.query;
    const query = {};
    if (quizId) query.quizId = quizId;
    if (userId) query.userId = userId;

    const total = await QuizAttempt.countDocuments(query);
    const attempts = await QuizAttempt.find(query)
      .populate('userId', 'firstName lastName email')
      .populate('quizId', 'title')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ attempts, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } });
  } catch (error) { res.status(500).json({ message: 'Failed to fetch quiz attempts' }); }
};
