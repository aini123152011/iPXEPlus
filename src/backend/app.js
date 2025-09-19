/**
 * iPXE Plus Backend Application
 * Main entry point for the server
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');
const fs = require('fs');

// Import configurations
const config = require('./config');
const { connectDB } = require('./config/database');
const { connectRedis } = require('./config/redis');

// Import middlewares
const errorHandler = require('./middlewares/errorHandler');
const notFound = require('./middlewares/notFound');
const rateLimiter = require('./middlewares/rateLimiter');

// Import routes (will be added later)
// const authRoutes = require('./routes/auth.routes');
// const userRoutes = require('./routes/user.routes');
// const imageRoutes = require('./routes/image.routes');
// const serverRoutes = require('./routes/server.routes');
// const configRoutes = require('./routes/config.routes');
// const deploymentRoutes = require('./routes/deployment.routes');
// const driverRoutes = require('./routes/driver.routes');
// const scriptRoutes = require('./routes/script.routes');
// const monitorRoutes = require('./routes/monitor.routes');

// Create Express app
const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Setup logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  // Create logs directory if it doesn't exist
  const logsDir = path.join(__dirname, config.log.dir);
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
  
  // Create a write stream for access logs
  const accessLogStream = fs.createWriteStream(
    path.join(logsDir, 'access.log'),
    { flags: 'a' }
  );
  
  app.use(morgan('combined', { stream: accessLogStream }));
}

// Setup middlewares
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files for uploaded images
app.use('/static', express.static(path.join(__dirname, config.upload.dir)));

// Rate limiting
app.use('/api/', rateLimiter);

// API Routes (will be added later)
const apiPrefix = config.app.apiPrefix;
// app.use(`${apiPrefix}/auth`, authRoutes);
// app.use(`${apiPrefix}/users`, userRoutes);
// app.use(`${apiPrefix}/images`, imageRoutes);
// app.use(`${apiPrefix}/servers`, serverRoutes);
// app.use(`${apiPrefix}/configs`, configRoutes);
// app.use(`${apiPrefix}/deployments`, deploymentRoutes);
// app.use(`${apiPrefix}/drivers`, driverRoutes);
// app.use(`${apiPrefix}/scripts`, scriptRoutes);
// app.use(`${apiPrefix}/monitor`, monitorRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: require('./package.json').version
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'iPXE Plus Backend API',
    version: require('./package.json').version,
    documentation: `${config.app.apiPrefix}/docs`
  });
});

// Error handling middlewares
app.use(notFound);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Connect to MongoDB (skip in test mode)
    if (process.env.SKIP_DB !== 'true') {
      try {
        await connectDB();
        console.log('✅ MongoDB connected successfully');
      } catch (dbError) {
        console.warn('⚠️  MongoDB connection failed, running without database');
        console.warn('   Set SKIP_DB=true to suppress this warning');
      }
      
      // Connect to Redis
      try {
        await connectRedis();
        console.log('✅ Redis connected successfully');
      } catch (redisError) {
        console.warn('⚠️  Redis connection failed, running without cache');
      }
    } else {
      console.log('ℹ️  Running in standalone mode (no database)');
    }
    
    // Start listening
    const port = config.app.port;
    app.listen(port, () => {
      console.log(`🚀 Server is running on port ${port}`);
      console.log(`📦 Environment: ${process.env.NODE_ENV}`);
      console.log(`📚 API Documentation: http://localhost:${port}${config.app.apiPrefix}/docs`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  mongoose.connection.close();
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;