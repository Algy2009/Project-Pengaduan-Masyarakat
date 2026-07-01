const express = require('express');
const router = express.Router();

const authCtrl = require('../controllers/authController');
const userCtrl = require('../controllers/userController');
const laporanCtrl = require('../controllers/laporanController');
const commentCtrl = require('../controllers/commentController');
const categoryCtrl = require('../controllers/categoryController');
const statsCtrl = require('../controllers/statsController');
const timelineCtrl = require('../controllers/timelineController');
const notifCtrl = require('../controllers/notificationController');
const forgotCtrl = require('../controllers/forgotPasswordController');

const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ─── AUTH ────────────────────────────────────────────────
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', authenticate, authCtrl.getMe);
router.put('/auth/change-password', authenticate, authCtrl.changePassword);

// ─── FORGOT & RESET PASSWORD (PUBLIC - tanpa authenticate) ───
router.post('/forgot-password', forgotCtrl.forgotPassword);
router.get('/reset-password/:token', forgotCtrl.verifyToken);
router.post('/reset-password/:token', forgotCtrl.resetPassword);

// ─── USERS (super_admin only) ────────────────────────────
router.get('/users', authenticate, authorize('super_admin'), userCtrl.getAll);
router.get('/users/:id', authenticate, authorize('super_admin'), userCtrl.getById);
router.post('/users', authenticate, authorize('super_admin'), userCtrl.create);
router.put('/users/:id', authenticate, authorize('super_admin'), userCtrl.update);
router.delete('/users/:id', authenticate, authorize('super_admin'), userCtrl.remove);

// ─── CATEGORIES ──────────────────────────────────────────
router.get('/categories', authenticate, categoryCtrl.getAll);
router.get('/categories/:id', authenticate, categoryCtrl.getById);
router.post('/categories', authenticate, authorize('admin', 'super_admin'), categoryCtrl.create);
router.put('/categories/:id', authenticate, authorize('admin', 'super_admin'), categoryCtrl.update);
router.delete('/categories/:id', authenticate, authorize('super_admin'), categoryCtrl.remove);

// ─── LAPORAN ─────────────────────────────────────────────
router.get('/laporan', authenticate, laporanCtrl.getAll);
router.get('/laporan/:id', authenticate, laporanCtrl.getById);
router.post('/laporan', authenticate, upload.single('image'), laporanCtrl.create);
router.put('/laporan/:id', authenticate, upload.single('image'), laporanCtrl.update);
router.delete('/laporan/:id', authenticate, laporanCtrl.remove);
router.patch('/laporan/:id/status', authenticate, authorize('admin', 'super_admin'), laporanCtrl.updateStatus);

// ─── COMMENTS ────────────────────────────────────────────
router.get('/laporan/:laporanId/comments', authenticate, commentCtrl.getAll);
router.post('/laporan/:laporanId/comments', authenticate, commentCtrl.create);
router.put('/comments/:id', authenticate, commentCtrl.update);
router.delete('/comments/:id', authenticate, commentCtrl.remove);

// ─── STATS & NOTIFICATIONS ───────────────────────────────
router.get('/stats', authenticate, statsCtrl.getStats);
router.get('/laporan/:laporanId/timeline', authenticate, timelineCtrl.getTimeline);

router.get('/notifications', authenticate, notifCtrl.getAll);
router.patch('/notifications/read-all', authenticate, notifCtrl.readAll);

// ─── PROFILE ─────────────────────────────────────────────
router.put('/auth/profile', authenticate, upload.single('avatar'), async (req, res) => {
  try {
    const { name } = req.body
    const avatar = req.file ? req.file.filename : undefined

    const updates = []
    const params = []

    if (name) {
      updates.push('name = ?')
      params.push(name)
    }

    if (avatar) {
      updates.push('avatar = ?')
      params.push(avatar)
    }

    if (!updates.length) {
      return res.json({
        success: false,
        message: 'Tidak ada yang diupdate.'
      })
    }

    params.push(req.user.id)

    const db = require('../config/database')
    const response = require('../utils/response')

    await db.query(
      'UPDATE users SET ' + updates.join(', ') + ' WHERE id = ?',
      params
    )

    const [user] = await db.query(
      'SELECT id, name, email, role, avatar, created_at FROM users WHERE id = ?',
      [req.user.id]
    )

    return response.success(
      res,
      user[0],
      'Profil berhasil diperbarui.'
    )

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    })
  }
})   

module.exports = router;