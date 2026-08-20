const User = require('./User');
const Course = require('./Course');
const Quiz = require('./Quiz');
const QuizAttempt = require('./QuizAttempt');
const AIInterview = require('./AIInterview');
const Activity = require('./Activity');
const Certificate = require('./Certificate');
const ContactMessage = require('./ContactMessage');
const Job = require('./Job');
const Internship = require('./Internship');
const Application = require('./Application');
const Payment = require('./Payment');
const ITService = require('./ITService');
const DeveloperHiring = require('./DeveloperHiring');

module.exports = {
  // MongoDB models
  User,
  Course,
  Quiz,
  QuizAttempt,
  AIInterview,
  Activity,
  Certificate,
  ContactMessage,
  // PostgreSQL models
  Job,
  Internship,
  Application,
  Payment,
  ITService,
  DeveloperHiring,
};
