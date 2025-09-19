/**
 * MongoDB Database Connection Configuration
 */

const mongoose = require('mongoose');
const config = require('./index');

// MongoDB connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.database.mongodb.uri, config.database.mongodb.options);
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
    });
    
    // Enable query logging in development
    if (config.app.env === 'development') {
      mongoose.set('debug', true);
    }
    
    return conn;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    throw error;
  }
};

// Gracefully close MongoDB connection
const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
  }
};

module.exports = {
  connectDB,
  closeDB
};