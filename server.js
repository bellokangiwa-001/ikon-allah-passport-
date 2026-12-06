require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authMiddleware = require('./middleware/authMiddleware');
const removeBgRoutes = require('./routes/removeBgRoutes');

const app = express();
const cors = require('cors');
app.set('trust proxy', 1);
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(express.json());
app.use(cors());

// Main health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Ikon Allah Passport Studio Server is running.',
    version: '1.0.0',
  });
});

// API health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
  });
});

// Rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});

console.log('========== DIAGNOSTIC TEST ==========');

console.log('API LIMITER:', typeof apiLimiter);
console.log('AUTH MIDDLEWARE:', typeof authMiddleware);
console.log('REMOVE BG ROUTES:', typeof removeBgRoutes);

console.log('=====================================');

app.use('/api', apiLimiter, authMiddleware, removeBgRoutes);
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);

  if (err instanceof require('multer').MulterError) {
    return res.status(
      err.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    ).json({
      success: false,
      message: err.message,
    });
  }

  res.status(400).json({
    success: false,
    message: err.message || 'Something went wrong.',
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log('====================================');
  console.log(' IKON ALLAH PASSPORT STUDIO SERVER');
  console.log('====================================');
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log('Status: RUNNING');
  console.log('====================================');
});