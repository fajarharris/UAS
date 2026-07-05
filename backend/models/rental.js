const db = require('../config/db');

const Rental = {
  async getAll() {
    const [rows] = await db.execute(`
      SELECT * FROM rentals
      ORDER BY created_at DESC
    `);
    return rows;
  },

  async getById(id) {
    const [rows] = await db.execute(
      'SELECT * FROM rentals WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  async create(data) {
    const {
      customerName,
      customerPhone,
      vehicleId,
      startDate,
      endDate,
      withDriver,
      totalPrice,
      status,
      createdBy,
    } = data;

    const [result] = await db.execute(
      `INSERT INTO rentals
      (customer_name, customer_phone, vehicle_id, start_date, end_date,
      with_driver, total_price, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customerName,
        customerPhone,
        vehicleId,
        startDate,
        endDate,
        withDriver,
        totalPrice,
        status || 'Menunggu',
        createdBy || null,
      ]
    );

    return result.insertId;
  },

  async update(id, data) {
    const {
      customerName,
      customerPhone,
      vehicleId,
      startDate,
      endDate,
      withDriver,
      totalPrice,
      status,
    } = data;

    await db.execute(
      `UPDATE rentals SET
      customer_name=?,
      customer_phone=?,
      vehicle_id=?,
      start_date=?,
      end_date=?,
      with_driver=?,
      total_price=?,
      status=?
      WHERE id=?`,
      [
        customerName,
        customerPhone,
        vehicleId,
        startDate,
        endDate,
        withDriver,
        totalPrice,
        status,
        id,
      ]
    );
  },

  async updateStatus(id, status) {
    await db.execute(
      'UPDATE rentals SET status = ? WHERE id = ?',
      [status, id]
    );
  },

  async delete(id) {
    await db.execute(
      'DELETE FROM rentals WHERE id = ?',
      [id]
    );
  },
};

module.exports = Rental;