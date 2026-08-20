const mongoose = require('mongoose');

const connectMongoDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Mongoose 7+ doesn't need these options, but keeping for clarity
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    // Don't exit in development if PostgreSQL is primary
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    console.warn('Continuing without MongoDB...');
    return null;
  }
};

module.exports = connectMongoDB;
