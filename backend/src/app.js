require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');

const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_MOBILE = NODE_ENV === 'mobile';

// ─── Middleware ───────────────────────────────────────────
if (IS_MOBILE) {
  // Mode mobile: izinin semua origin
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }));
  app.options('*', cors());
} else {
  // Mode development biasa (buat website)
  app.use(cors());
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ─── Routes ──────────────────────────────────────────────
app.use('/api', routes);

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 API Sistem Pelaporan Pengaduan Masyarakat',
    version: '1.0.0',
    docs: '/api',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} tidak ditemukan.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'Ukuran file melebihi batas maksimal (5MB).' });
  }
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// ─── Start Server ─────────────────────────────────────────
const HOST = IS_MOBILE ? '0.0.0.0' : 'localhost';

app.listen(PORT, HOST, () => {
  console.log(`\n🚀 Server berjalan di http://${HOST}:${PORT}`);
  console.log(`📁 Upload path: ${process.env.UPLOAD_PATH || 'uploads/images'}`);
  console.log(`🌍 Environment: ${NODE_ENV}`);
  
  if (IS_MOBILE) {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const net of interfaces[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(`📱 Mobile akses di http://${net.address}:${PORT}`);
        }
      }
    }
  }
  console.log('');
});