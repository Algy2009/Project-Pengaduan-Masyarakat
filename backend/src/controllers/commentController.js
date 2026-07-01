const db = require('../config/database');
const response = require('../utils/response');

// GET /api/laporan/:laporanId/comments
const getAll = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT cm.*, u.name as user_name, u.role as user_role
       FROM comments cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.laporan_id = ?
       ORDER BY cm.created_at ASC`,
      [req.params.laporanId]
    );
    return response.success(res, rows);
  } catch (err) {
    return response.error(res, err.message);
  }
};

// POST /api/laporan/:laporanId/comments
const create = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return response.error(res, 'Konten komentar wajib diisi.', 400);
    }

    const [laporan] = await db.execute('SELECT id FROM laporan WHERE id = ?', [req.params.laporanId]);
    if (!laporan.length) return response.error(res, 'Laporan tidak ditemukan.', 404);

    const [result] = await db.execute(
      'INSERT INTO comments (laporan_id, user_id, content) VALUES (?, ?, ?)',
      [req.params.laporanId, req.user.id, content.trim()]
    );

    const [comment] = await db.execute(
      `SELECT cm.*, u.name as user_name, u.role as user_role
       FROM comments cm JOIN users u ON cm.user_id = u.id
       WHERE cm.id = ?`,
      [result.insertId]
    );

    return response.success(res, comment[0], 'Komentar berhasil ditambahkan.', 201);
  } catch (err) {
    return response.error(res, err.message);
  }
};

// PUT /api/comments/:id
const update = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) return response.error(res, 'Konten wajib diisi.', 400);

    const [existing] = await db.execute('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    if (!existing.length) return response.error(res, 'Komentar tidak ditemukan.', 404);

    if (req.user.role === 'user' && existing[0].user_id !== req.user.id) {
      return response.error(res, 'Anda tidak dapat mengedit komentar orang lain.', 403);
    }

    await db.execute('UPDATE comments SET content = ? WHERE id = ?', [content.trim(), req.params.id]);

    const [updated] = await db.execute(
      `SELECT cm.*, u.name as user_name FROM comments cm JOIN users u ON cm.user_id = u.id WHERE cm.id = ?`,
      [req.params.id]
    );

    return response.success(res, updated[0], 'Komentar berhasil diperbarui.');
  } catch (err) {
    return response.error(res, err.message);
  }
};

// DELETE /api/comments/:id
const remove = async (req, res) => {
  try {
    const [existing] = await db.execute('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    if (!existing.length) return response.error(res, 'Komentar tidak ditemukan.', 404);

    const isOwner = existing[0].user_id === req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);

    if (!isOwner && !isAdmin) {
      return response.error(res, 'Anda tidak dapat menghapus komentar ini.', 403);
    }

    await db.execute('DELETE FROM comments WHERE id = ?', [req.params.id]);
    return response.success(res, null, 'Komentar berhasil dihapus.');
  } catch (err) {
    return response.error(res, err.message);
  }
};

module.exports = { getAll, create, update, remove };
