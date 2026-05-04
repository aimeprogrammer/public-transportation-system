const { pool } = require('../config/db');

const Booking = {
  // Create a new booking
  create: async (booking) => {
    const [result] = await pool.execute(
      'INSERT INTO bookings (customer_id, trip_id, passenger_count, special_instructions, total_price) VALUES (?, ?, ?, ?, ?)',
      [booking.customer_id, booking.trip_id, booking.passenger_count, booking.special_instructions, booking.total_price]
    );
    return result.insertId;
  },

  // Find booking by id with full details
  findById: async (id) => {
    const [rows] = await pool.execute(
      `SELECT b.*, t.pickup_location, t.destination, t.trip_date, t.departure_time, t.vehicle_type,
       t.status as trip_status, t.company_price, t.driver_price,
       c.company_name, c.phone as company_phone,
       CONCAT(d.first_name, ' ', d.last_name) as driver_name, d.phone as driver_phone, d.vehicle_plate,
       cu.first_name as customer_first_name, cu.last_name as customer_last_name
       FROM bookings b
       JOIN trips t ON b.trip_id = t.id
       JOIN companies c ON t.company_id = c.id
       LEFT JOIN drivers d ON t.driver_id = d.id
       JOIN customers cu ON b.customer_id = cu.id
       WHERE b.id = ?`,
      [id]
    );
    return rows[0];
  },

  // Get all bookings for a customer
  getByCustomerId: async (customerId, status = null) => {
    let query = `
      SELECT b.*, t.pickup_location, t.destination, t.trip_date, t.departure_time, t.vehicle_type,
      t.status as trip_status, c.company_name,
      CONCAT(d.first_name, ' ', d.last_name) as driver_name, d.vehicle_plate
      FROM bookings b
      JOIN trips t ON b.trip_id = t.id
      JOIN companies c ON t.company_id = c.id
      LEFT JOIN drivers d ON t.driver_id = d.id
      WHERE b.customer_id = ?`;
    const params = [customerId];

    if (status) {
      if (status === 'active') {
        query += ` AND b.booking_status IN ('pending', 'confirmed', 'assigned', 'in_progress')`;
      } else {
        query += ' AND b.booking_status = ?';
        params.push(status);
      }
    }

    query += ' ORDER BY b.created_at DESC';
    const [rows] = await pool.execute(query, params);
    return rows;
  },

  // Update booking status
  updateStatus: async (id, status) => {
    const [result] = await pool.execute(
      'UPDATE bookings SET booking_status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  },

  // Update payment status
  updatePaymentStatus: async (id, paymentStatus) => {
    const [result] = await pool.execute(
      'UPDATE bookings SET payment_status = ? WHERE id = ?',
      [paymentStatus, id]
    );
    return result.affectedRows > 0;
  },

  // Count bookings by customer and status
  countByCustomerIdAndStatus: async (customerId, status) => {
    const [rows] = await pool.execute(
      'SELECT COUNT(*) as count FROM bookings WHERE customer_id = ? AND booking_status = ?',
      [customerId, status]
    );
    return rows[0].count;
  },

  // Get recent bookings
  getRecentByCustomerId: async (customerId, limit = 5) => {
    const [rows] = await pool.execute(
      `SELECT b.*, t.pickup_location, t.destination, t.trip_date, t.departure_time,
      c.company_name
      FROM bookings b
      JOIN trips t ON b.trip_id = t.id
      JOIN companies c ON t.company_id = c.id
      WHERE b.customer_id = ?
      ORDER BY b.created_at DESC
      LIMIT ?`,
      [customerId, limit]
    );
    return rows;
  }
};

module.exports = Booking;

