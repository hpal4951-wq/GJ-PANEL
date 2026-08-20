const { Op } = require('sequelize');
const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const AIInterview = require('../models/AIInterview');
const Certificate = require('../models/Certificate');
const Activity = require('../models/Activity');
const Job = require('../models/Job');
const Internship = require('../models/Internship');
const Application = require('../models/Application');
const Payment = require('../models/Payment');

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, activeUsers, students, interns, developers, admins,
      totalJobs, totalInternships, totalCourses,
      totalQuizzes, totalCertificates, totalApplications,
      quizAttempts,
      successfulPayments, failedPayments,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true, isBlocked: false }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'intern' }),
      User.countDocuments({ role: 'developer' }),
      User.countDocuments({ role: 'admin' }),
      Job.count().catch(() => 0),
      Internship.count().catch(() => 0),
      Course.countDocuments(),
      Quiz.countDocuments(),
      Certificate.countDocuments(),
      Application.count().catch(() => 0),
      QuizAttempt.countDocuments(),
      Payment.count({ where: { status: 'success' } }).catch(() => 0),
      Payment.count({ where: { status: 'failed' } }).catch(() => 0),
    ]);

    res.json({
      totalUsers,
      activeUsers,
      students,
      interns,
      developers,
      admins,
      totalJobs,
      totalInternships,
      totalCourses,
      totalQuizzes,
      totalCertificates,
      totalApplications,
      quizAttempts,
      successfulPayments,
      failedPayments,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
};

exports.getUserGrowth = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const users = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const data = users.map(u => ({ month: u._id, count: u.count }));
    res.json(data);
  } catch (error) {
    console.error('User growth error:', error);
    res.status(500).json({ message: 'Failed to fetch user growth' });
  }
};

exports.getApplicationStats = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    let applications = [];
    try {
      applications = await Application.findAll({
        where: { createdAt: { [Op.gte]: sixMonthsAgo } },
        attributes: [
          [require('sequelize').fn('date_trunc', 'month', require('sequelize').col('created_at')), 'month'],
          [require('sequelize').fn('count', require('sequelize').col('id')), 'count'],
        ],
        group: [require('sequelize').fn('date_trunc', 'month', require('sequelize').col('created_at'))],
        order: [[require('sequelize').fn('date_trunc', 'month', require('sequelize').col('created_at')), 'ASC']],
        raw: true,
      });
    } catch (e) {
      // PostgreSQL might not be connected
    }

    res.json(applications.map(a => ({
      month: a.month ? a.month.toISOString().slice(0, 7) : 'unknown',
      count: parseInt(a.count) || 0,
    })));
  } catch (error) {
    console.error('Application stats error:', error);
    res.status(500).json({ message: 'Failed to fetch application stats' });
  }
};

exports.getPaymentStats = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    let payments = [];
    try {
      payments = await Payment.findAll({
        where: {
          status: 'success',
          createdAt: { [Op.gte]: sixMonthsAgo },
        },
        attributes: [
          [require('sequelize').fn('date_trunc', 'month', require('sequelize').col('created_at')), 'month'],
          [require('sequelize').fn('count', require('sequelize').col('id')), 'count'],
          [require('sequelize').fn('sum', require('sequelize').col('amount')), 'total'],
        ],
        group: [require('sequelize').fn('date_trunc', 'month', require('sequelize').col('created_at'))],
        order: [[require('sequelize').fn('date_trunc', 'month', require('sequelize').col('created_at')), 'ASC']],
        raw: true,
      });
    } catch (e) {
      // PostgreSQL might not be connected
    }

    res.json(payments.map(p => ({
      month: p.month ? p.month.toISOString().slice(0, 7) : 'unknown',
      count: parseInt(p.count) || 0,
      total: parseFloat(p.total) || 0,
    })));
  } catch (error) {
    console.error('Payment stats error:', error);
    res.status(500).json({ message: 'Failed to fetch payment stats' });
  }
};

exports.getRecentUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(10);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch recent users' });
  }
};

exports.getRecentApplications = async (req, res) => {
  try {
    let applications = [];
    try {
      applications = await Application.findAll({
        order: [['created_at', 'DESC']],
        limit: 10,
        raw: true,
      });
    } catch (e) {}
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch recent applications' });
  }
};

exports.getRecentPayments = async (req, res) => {
  try {
    let payments = [];
    try {
      payments = await Payment.findAll({
        order: [['created_at', 'DESC']],
        limit: 10,
        raw: true,
      });
    } catch (e) {}
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch recent payments' });
  }
};

exports.getRecentActivities = async (req, res) => {
  try {
    const activities = await Activity.find().sort({ createdAt: -1 }).limit(20);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch recent activities' });
  }
};

exports.getQuizStats = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const attempts = await QuizAttempt.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          avgScore: { $avg: '$percentage' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(attempts.map(a => ({
      month: a._id,
      count: a.count,
      avgScore: Math.round(a.avgScore || 0),
    })));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch quiz stats' });
  }
};

exports.getCourseActivity = async (req, res) => {
  try {
    const courses = await Course.find().sort({ enrolledCount: -1 }).limit(10);
    res.json(courses.map(c => ({
      name: c.title,
      enrolled: c.enrolledCount,
      rating: c.rating,
    })));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch course activity' });
  }
};
