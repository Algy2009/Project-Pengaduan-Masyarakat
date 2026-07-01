const db = require('../config/database');
const response = require('../utils/response');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');

// Konfigurasi email dari .env
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Forgot Password - Kirim link reset ke email
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return response.error(res, 'Email wajib diisi.', 400);
    }

    // Cek apakah email terdaftar
    const [users] = await db.query('SELECT id, name, email FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return response.error(res, 'Email tidak ditemukan.', 404);
    }

    const user = users[0];
    
    // Generate token reset password
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 jam

    // Cek apakah kolom reset_token dan reset_expires sudah ada
    try {
      await db.query(
        'UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?',
        [resetToken, resetExpires, user.id]
      );
    } catch (err) {
      // Jika kolom belum ada, buat kolom dulu
      if (err.code === 'ER_BAD_FIELD_ERROR') {
        await db.query('ALTER TABLE users ADD COLUMN reset_token VARCHAR(255) NULL');
        await db.query('ALTER TABLE users ADD COLUMN reset_expires DATETIME NULL');
        await db.query(
          'UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?',
          [resetToken, resetExpires, user.id]
        );
      } else {
        throw err;
      }
    }

    // Buat link reset password
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

    // Kirim email
    const mailOptions = {
      from: `"Aduin" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: 'Reset Password - Aduin',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #F07D38; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">Aduin</h1>
          </div>
          <div style="padding: 20px; border: 1px solid #e0e0e0; border-top: none;">
            <h2 style="color: #F07D38;">Reset Password</h2>
            <p>Halo <strong>${user.name}</strong>,</p>
            <p>Kami menerima permintaan untuk mereset password akun Anda. Klik tombol di bawah ini untuk membuat password baru:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #F07D38; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p>Atau copy link ini: <br/> <a href="${resetUrl}">${resetUrl}</a></p>
            <p style="color: #ff0000; font-size: 12px;">Link ini akan kadaluarsa dalam 1 jam.</p>
            <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>
            <hr/>
            <p style="color: #666; font-size: 12px;">© 2024 Aduin — SMK Taruna Bhakti</p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    return response.success(res, null, 'Link reset password telah dikirim ke email Anda.');
  } catch (err) {
    console.error(err);
    return response.error(res, err.message);
  }
};

// Verify Token
const verifyToken = async (req, res) => {
  try {
    const { token } = req.params;

    const [users] = await db.query(
      'SELECT id FROM users WHERE reset_token = ? AND reset_expires > NOW()',
      [token]
    );

    if (users.length === 0) {
      return response.error(res, 'Token tidak valid atau sudah kadaluarsa.', 400);
    }

    return response.success(res, null, 'Token valid.');
  } catch (err) {
    return response.error(res, err.message);
  }
};

// Reset Password
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return response.error(res, 'Password minimal 6 karakter.', 400);
    }

    // Cari user dengan token yang valid dan belum kadaluarsa
    const [users] = await db.query(
      'SELECT id FROM users WHERE reset_token = ? AND reset_expires > NOW()',
      [token]
    );

    if (users.length === 0) {
      return response.error(res, 'Token reset password tidak valid atau sudah kadaluarsa.', 400);
    }

    const user = users[0];

    // Hash password baru
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password dan hapus token
    await db.query(
      'UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
      [hashedPassword, user.id]
    );

    return response.success(res, null, 'Password berhasil direset. Silakan login.');
  } catch (err) {
    console.error(err);
    return response.error(res, err.message);
  }
};

module.exports = { forgotPassword, verifyToken, resetPassword };