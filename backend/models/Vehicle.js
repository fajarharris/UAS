const db = require('../config/db');

const Vehicle = {

  async getAll() {
    const [rows] = await db.execute(
      'SELECT * FROM vehicles ORDER BY created_at DESC'
    );
    return rows;
  },

  async getById(id) {
    const [rows] = await db.execute(
      'SELECT * FROM vehicles WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  async create(vehicleData) {
    const {
      name,
      type,
      category,
      pricePerDay,
      plateNumber,
      transmission,
      seats,
      status,
      imageUrl
    } = vehicleData;

    const [result] = await db.execute(
      `INSERT INTO vehicles
      (name, type, category, price_per_day, plate_number,
       transmission, seats, status, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        type,
        category,
        pricePerDay,
        plateNumber,
        transmission || 'Matic',
        seats || 2,
        status || 'Tersedia',
        imageUrl || ''
      ]
    );

    return result.insertId;
  },

  async update(id, vehicleData) {
    const {
      name,
      type,
      category,
      pricePerDay,
      plateNumber,
      transmission,
      seats,
      status,
      imageUrl
    } = vehicleData;

    await db.execute(
      `UPDATE vehicles SET
      name = ?,
      type = ?,
      category = ?,
      price_per_day = ?,
      plate_number = ?,
      transmission = ?,
      seats = ?,
      status = ?,
      image_url = ?
      WHERE id = ?`,
      [
        name,
        type,
        category,
        pricePerDay,
        plateNumber,
        transmission,
        seats,
        status,
        imageUrl,
        id
      ]
    );
  },

  async updateStatus(id, status) {
    await db.execute(
      'UPDATE vehicles SET status = ? WHERE id = ?',
      [status, id]
    );
  },

  async delete(id) {
    await db.execute(
      'DELETE FROM vehicles WHERE id = ?',
      [id]
    );
  }

};

module.exports = Vehicle;