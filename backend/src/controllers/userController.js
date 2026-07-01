  const bcrypt = require('bcryptjs');
  const db = require('../config/database');
  const response = require('../utils/response');
  

  const getAll = async (req, res) => {
    try {
      const page   = parseInt(req.query.page)  || 1
      const limit  = parseInt(req.query.limit) || 10
      const offset = (page - 1) * limit
      const role   = req.query.role   || ''
      const search = req.query.search || ''

      let where = 'WHERE 1=1'
      const params = []

      if (role)   { where += ' AND role = ?'; params.push(role) }
      if (search) { where += ' AND (name LIKE ? OR email LIKE ?)'; params.push('%' + search + '%', '%' + search + '%') }

      const [total] = await db.query('SELECT COUNT(*) as count FROM users ' + where, params)
      const [rows]  = await db.query(
        'SELECT id, name, email, role, avatar, is_active, created_at FROM users ' + where + ' ORDER BY created_at DESC LIMIT ' + limit + ' OFFSET ' + offset,
        params
      )

      return response.paginate(res, rows, {
        total: total[0].count, page, limit,
        totalPages: Math.ceil(total[0].count / limit),
      })
    } catch (err) {
      return response.error(res, err.message)
    }
  }

  const getById = async (req, res) => {
    try {
      const [rows] = await db.query(
        'SELECT id, name, email, role, avatar, is_active, created_at FROM users WHERE id = ?',
        [req.params.id]
      )
      if (!rows.length) return response.error(res, 'User tidak ditemukan.', 404)
      return response.success(res, rows[0])
    } catch (err) {
      return response.error(res, err.message)
    }
  }

  const create = async (req, res) => {
    try {
      const { name, email, password, role = 'user' } = req.body
      if (!name || !email || !password) return response.error(res, 'Nama, email, dan password wajib diisi.', 400)

      const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email])
      if (existing.length) return response.error(res, 'Email sudah terdaftar.', 409)

      const hashed = await bcrypt.hash(password, 10)
      const [result] = await db.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, hashed, role]
      )
      const [user] = await db.query(
        'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
        [result.insertId]
      )
      return response.success(res, user[0], 'User berhasil dibuat.', 201)
    } catch (err) {
      return response.error(res, err.message)
    }
  }

  const update = async (req, res) => {
    try {
      const { name, email, role, is_active } = req.body
      const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id])
      if (!existing.length) return response.error(res, 'User tidak ditemukan.', 404)

      await db.query(
        'UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email), role = COALESCE(?, role), is_active = COALESCE(?, is_active) WHERE id = ?',
        [name || null, email || null, role || null, is_active !== undefined ? is_active : null, req.params.id]
      )
      const [user] = await db.query(
        'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?',
        [req.params.id]
      )
      return response.success(res, user[0], 'User berhasil diperbarui.')
    } catch (err) {
      return response.error(res, err.message)
    }
  }

  const remove = async (req, res) => {
    try {
      if (parseInt(req.params.id) === req.user.id) {
        return response.error(res, 'Tidak dapat menghapus akun sendiri.', 400)
      }
      const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id])
      if (!existing.length) return response.error(res, 'User tidak ditemukan.', 404)

      await db.query('DELETE FROM users WHERE id = ?', [req.params.id])
      return response.success(res, null, 'User berhasil dihapus.')
    } catch (err) {
      return response.error(res, err.message)
    }
  }

  module.exports = { getAll, getById, create, update, remove }