require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const Certificate = require('../models/Certificate');
const ContactMessage = require('../models/ContactMessage');
const Activity = require('../models/Activity');
const AIInterview = require('../models/AIInterview');
const QuizAttempt = require('../models/QuizAttempt');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Quiz.deleteMany({}),
      Certificate.deleteMany({}),
      ContactMessage.deleteMany({}),
      Activity.deleteMany({}),
      AIInterview.deleteMany({}),
      QuizAttempt.deleteMany({}),
    ]);

    // Create admin user
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'GJVENZA',
      email: 'admin@gjvenza.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890',
      bio: 'GJVENZA Platform Administrator',
    });

    // Create sample users
    const users = await User.create([
      { firstName: 'John', lastName: 'Doe', email: 'john@example.com', password: 'password123', role: 'student', skills: ['JavaScript', 'React'] },
      { firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', password: 'password123', role: 'student', skills: ['Python', 'Django'] },
      { firstName: 'Mike', lastName: 'Johnson', email: 'mike@example.com', password: 'password123', role: 'intern', skills: ['Java', 'Spring Boot'] },
      { firstName: 'Sarah', lastName: 'Williams', email: 'sarah@example.com', password: 'password123', role: 'developer', skills: ['React', 'Node.js', 'TypeScript'] },
      { firstName: 'Alex', lastName: 'Brown', email: 'alex@example.com', password: 'password123', role: 'client' },
      { firstName: 'Emily', lastName: 'Davis', email: 'emily@example.com', password: 'password123', role: 'student', skills: ['HTML', 'CSS', 'JavaScript'] },
      { firstName: 'Chris', lastName: 'Wilson', email: 'chris@example.com', password: 'password123', role: 'developer', skills: ['Go', 'Rust', 'Python'] },
      { firstName: 'Lisa', lastName: 'Martinez', email: 'lisa@example.com', password: 'password123', role: 'intern', skills: ['React', 'Firebase'] },
    ]);

    // Create courses
    const courses = await Course.create([
      {
        title: 'Full Stack Web Development',
        description: 'Complete web development course covering HTML, CSS, JavaScript, React, Node.js, and MongoDB.',
        shortDescription: 'Learn full stack development from scratch',
        category: 'Web Development',
        isPublished: true,
        enrolledCount: 1240,
        rating: 4.7,
        instructor: 'GJVENZA Academy',
        difficulty: 'intermediate',
        price: 49.99,
        isFree: false,
        totalLessons: 48,
        totalDuration: '32 hours',
      },
      {
        title: 'Python for Data Science',
        description: 'Master Python programming for data analysis, visualization, and machine learning.',
        category: 'Data Science',
        isPublished: true,
        enrolledCount: 890,
        rating: 4.5,
        instructor: 'GJVENZA Academy',
        difficulty: 'beginner',
        price: 39.99,
        isFree: false,
        totalLessons: 36,
        totalDuration: '24 hours',
      },
      {
        title: 'React Native Mobile Development',
        description: 'Build cross-platform mobile apps with React Native.',
        category: 'Mobile Development',
        isPublished: true,
        enrolledCount: 560,
        rating: 4.3,
        instructor: 'GJVENZA Academy',
        difficulty: 'intermediate',
        totalLessons: 40,
        totalDuration: '28 hours',
      },
      {
        title: 'Cloud Computing with AWS',
        description: 'Learn AWS services, deployment, and cloud architecture.',
        category: 'Cloud Computing',
        isPublished: false,
        enrolledCount: 0,
        instructor: 'GJVENZA Academy',
        difficulty: 'advanced',
        totalLessons: 0,
        totalDuration: '0 hours',
      },
    ]);

    // Create quizzes
    const quizzes = await Quiz.create([
      {
        title: 'JavaScript Fundamentals',
        description: 'Test your knowledge of JavaScript basics',
        category: 'Web Development',
        questions: [
          { questionText: 'What is the output of typeof null?', options: ['null', 'undefined', 'object', 'number'], correctAnswer: 2, marks: 1 },
          { questionText: 'Which method adds an element to the end of an array?', options: ['unshift()', 'push()', 'pop()', 'shift()'], correctAnswer: 1, marks: 1 },
          { questionText: 'What does === check?', options: ['Value only', 'Type only', 'Value and type', 'Reference'], correctAnswer: 2, marks: 1 },
          { questionText: 'Which keyword declares a block-scoped variable?', options: ['var', 'let', 'function', 'const'], correctAnswer: 1, marks: 1 },
          { questionText: 'What is a closure?', options: ['A function with access to its outer scope', 'A class method', 'A loop construct', 'A type of variable'], correctAnswer: 0, marks: 2 },
        ],
        timeLimit: 15,
        passingScore: 60,
        isActive: true,
        attemptsCount: 245,
        averageScore: 72,
      },
      {
        title: 'React Basics',
        description: 'Test your React knowledge',
        category: 'Web Development',
        questions: [
          { questionText: 'What is JSX?', options: ['JavaScript XML', 'Java Syntax Extension', 'JSON XML', 'None of these'], correctAnswer: 0, marks: 1 },
          { questionText: 'Which hook is used for state?', options: ['useEffect', 'useState', 'useContext', 'useReducer'], correctAnswer: 1, marks: 1 },
          { questionText: 'What is Virtual DOM?', options: ['Real DOM copy', 'Browser API', 'CSS concept', 'HTML element'], correctAnswer: 0, marks: 1 },
        ],
        timeLimit: 10,
        passingScore: 60,
        isActive: true,
        attemptsCount: 180,
        averageScore: 68,
      },
      {
        title: 'Python Basics',
        description: 'Python fundamentals quiz',
        category: 'Programming',
        questions: [
          { questionText: 'What is the correct file extension for Python?', options: ['.pyth', '.pt', '.py', '.python'], correctAnswer: 2, marks: 1 },
          { questionText: 'How do you create a variable?', options: ['var x = 5', 'x := 5', 'x = 5', 'let x = 5'], correctAnswer: 2, marks: 1 },
        ],
        timeLimit: 10,
        passingScore: 50,
        isActive: true,
        attemptsCount: 320,
        averageScore: 85,
      },
    ]);

    // Create quiz attempts
    await QuizAttempt.create([
      { userId: users[0]._id, quizId: quizzes[0]._id, answers: [{ questionIndex: 0, selectedAnswer: 2, isCorrect: true }], score: 5, totalMarks: 6, percentage: 83, passed: true, startTime: new Date(), endTime: new Date(), status: 'completed' },
      { userId: users[1]._id, quizId: quizzes[0]._id, answers: [], score: 3, totalMarks: 6, percentage: 50, passed: false, startTime: new Date(), endTime: new Date(), status: 'completed' },
      { userId: users[5]._id, quizId: quizzes[1]._id, answers: [], score: 2, totalMarks: 3, percentage: 67, passed: true, startTime: new Date(), endTime: new Date(), status: 'completed' },
    ]);

    // Create certificates
    await Certificate.create([
      { userId: users[0]._id, recipientName: 'John Doe', courseName: 'Full Stack Web Development', courseOrQuiz: 'course', score: 83, grade: 'A' },
      { userId: users[1]._id, recipientName: 'Jane Smith', courseName: 'Python for Data Science', courseOrQuiz: 'course', score: 91, grade: 'A+' },
      { userId: users[5]._id, recipientName: 'Emily Davis', courseName: 'React Basics', courseOrQuiz: 'quiz', score: 67, grade: 'B' },
    ]);

    // Create AI interviews
    await AIInterview.create([
      { userId: users[3]
