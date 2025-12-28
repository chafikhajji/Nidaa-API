const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const morgan = require('morgan');
require('dotenv').config();

const swaggerSpec = require('./config/swagger');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev')); // Logging

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 100, // 100 requests per hour per IP
  message: { 
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later.',
      message_ar: 'طلبات كثيرة جدًا، يرجى المحاولة لاحقًا'
    }
  }
});
app.use('/v1', limiter);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Nidaa API is running',
    message_ar: 'واجهة برمجة تطبيقات نداء تعمل',
    timestamp: new Date().toISOString()
  });
});

// API Routes
// TODO: Add routes here
app.use('/v1/mosques', require('./routes/mosques'));
app.use('/v1/adhan', require('./routes/adhan'));
pp.use('/v1/intangible', require('./routes/intangible'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Endpoint ${req.method} ${req.path} not found`,
      message_ar: 'نقطة النهاية غير موجودة'
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal server error',
      message_ar: 'خطأ في الخادم الداخلي'
    }
  });
});

module.exports = app;