const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {

  async getAll() {
    const [rows] = await db.execute(
      'SELECT id, name, email, phone, role, created_at, updated_at FROM users'
    );
    return rows;
  },

  async getById(id) {
    const [rows] = await db.execute(
      'SELECT id, name, email, phone, role, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );

    return rows[0];
  },

  async findByEmail(email) {
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    return rows[0];
  },

  async create(userData) {
    const {
      name,
      email,
      phone,
      password,
      role
    } = userData;

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      `INSERT INTO users
      (name, email, phone, password, role)
      VALUES (?, ?, ?, ?, ?)`,
      [
        name,
        email,
        phone || '',
        hashedPassword,
        role || 'staff'
      ]
    );

    return result.insertId;
  },

  async update(id, userData) {
    const {
      name,
      email,
      phone,
      role
    } = userData;

    await db.execute(
      `UPDATE users
       SET name = ?, email = ?, phone = ?, role = ?
       WHERE id = ?`,
      [
        name,
        email,
        phone,
        role,
        id
      ]
    );
  },

  async updatePassword(id, password) {
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
  },

  async delete(id) {
    await db.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
  },

  async comparePassword(candidatePassword, hashedPassword) {
    return bcrypt.compare(candidatePassword, hashedPassword);
  }

};

module.exports = User;