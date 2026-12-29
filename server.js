
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const db = require('./config/db');

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Check JWT secret
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('replace_this')) {
  console.warn('WARNING: Set a private JWT_SECRET in your .env file.');
}

// Create prescription upload directory
const prescriptionDir = path.join(
  __dirname,
  'uploads',
  'prescriptions'
);

fs.mkdirSync(prescriptionDir, { recursive: true });

// Create medicine image upload directory
const medicineImageDir = path.join(
  __dirname,
  'uploads',
  'medicines'
);

fs.mkdirSync(medicineImageDir, { recursive: true });

// ==========================================
// SECURITY AND MIDDLEWARE
// ==========================================

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: {
      policy: 'cross-origin'
    }
  })
);

// ALLOW REACT FRONTEND TO DISPLAY BACKEND IMAGES
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
});

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// ==========================================
// SERVE UPLOADED PRESCRIPTION IMAGES
// AND MEDICINE IMAGES
// ==========================================

app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'))
);

// ==========================================
// AUTHENTICATION RATE LIMIT
// ==========================================

app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 40
  })
);

// ==========================================
// DATABASE HEALTH CHECK
// ==========================================

app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');

    res.json({
      status: 'ok',
      message: 'Haramaya Online Pharmacy API is running.',
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      message: 'API is running but database is unavailable.'
    });
  }
});

// ==========================================
// API ROUTES
// ==========================================

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/payments', require('./routes/payments'));

// ==========================================
// HANDLE UNKNOWN API ROUTES
// ==========================================

app.use('/api', (_req, res) => {
  res.status(404).json({
    message: 'API endpoint not found.'
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).json({
    message: 'Unexpected server error.'
  });
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
