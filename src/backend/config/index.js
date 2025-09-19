/**
 * Application Configuration
 * Centralized configuration management
 */

const path = require('path');

module.exports = {
  app: {
    name: 'iPXE Plus',
    port: process.env.PORT || 3000,
    apiPrefix: process.env.API_PREFIX || '/api/v1',
    env: process.env.NODE_ENV || 'development'
  },

  database: {
    mongodb: {
      uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ipxeplus',
      options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000
      }
    },
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || '',
      db: 0,
      keyPrefix: 'ipxeplus:',
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      }
    }
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },

  upload: {
    dir: process.env.UPLOAD_DIR || '../../images',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5368709120, // 5GB
    allowedMimeTypes: [
      'application/x-iso9660-image',
      'application/octet-stream',
      'application/x-raw-disk-image'
    ]
  },

  pxe: {
    dhcpServer: process.env.DHCP_SERVER || '192.168.1.1',
    tftpServer: process.env.TFTP_SERVER || '192.168.1.1',
    httpServer: process.env.HTTP_SERVER || 'http://192.168.1.1',
    ipxeBootFile: process.env.IPXE_BOOT_FILE || 'undionly.kpxe'
  },

  log: {
    level: process.env.LOG_LEVEL || 'info',
    dir: process.env.LOG_DIR || '../../logs'
  },

  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:8080'],
    credentials: true
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100 // limit each IP to 100 requests per windowMs
  },

  email: {
    smtp: {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    },
    from: process.env.EMAIL_FROM || 'noreply@ipxeplus.local'
  },

  bcrypt: {
    saltRounds: 10
  },

  pagination: {
    defaultLimit: 20,
    maxLimit: 100
  }
};