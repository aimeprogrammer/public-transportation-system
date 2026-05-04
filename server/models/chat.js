const { pool } = require('../config/db');

const ChatMessage = {
  // Create a new chat message
  create: async (message) => {
    const [result] = await pool.execute(
      'INSERT INTO chat_messages (booking_id, sender_id, sender_type, message) VALUES (?, ?, ?, ?)',
      [message.booking_id, message.sender_id, message.sender_type, message.message]
    );
    return result.insertId;
  },

  // Get messages for a booking
  getByBookingId: async (bookingId) => {
    const [rows] = await pool.execute(
      `SELECT cm.*, 
       CONCAT(c.first_name, ' ', c.last_name) as customer_name,
       CONCAT(d.first_name, ' ', d.last_name) as driver_name,
       u.username as support_name
       FROM chat_messages cm
       LEFT JOIN customers c ON cm.sender_id = c.user_id AND cm.sender_type = 'customer'
       LEFT JOIN drivers d ON cm.sender_id = d.user_id AND cm.sender_type = 'driver'
       LEFT JOIN users u ON cm.sender_id = u.id AND cm.sender_type = 'support'
       WHERE cm.booking_id = ?
       ORDER BY cm.created_at ASC`,
      [bookingId]
    );
    return rows;
  },

  // Mark messages as read for a booking and recipient type
  markAsRead: async (bookingId, senderType) => {
    const [result] = await pool.execute(
      'UPDATE chat_messages SET is_read = TRUE WHERE booking_id = ? AND sender_type != ? AND is_read = FALSE',
      [bookingId, senderType]
    );
    return result.affectedRows > 0;
  },

  // Get unread count for a user across all bookings
  getUnreadCount: async (userId, senderType) => {
    const [rows] = await pool.execute(
      `SELECT COUNT(*) as count FROM chat_messages cm
       JOIN bookings b ON cm.booking_id = b.id
       JOIN customers c ON b.customer_id = c.id
       WHERE cm.sender_type != ? AND cm.is_read = FALSE
       AND (c.user_id = ? OR EXISTS (SELECT 1 FROM drivers d WHERE d.user_id = ? AND b.trip_id IN (SELECT t.id FROM trips t WHERE t.driver_id = d.id)))`,
      [senderType, userId, userId]
    );
    return rows[0].count;
  },

  // Get latest message for each booking
  getLatestByBooking: async (bookingIds) => {
    if (!bookingIds || bookingIds.length === 0) return [];
    const placeholders = bookingIds.map(() => '?').join(',');
    const [rows] = await pool.execute(
      `SELECT cm.* FROM chat_messages cm
       INNER JOIN (
         SELECT booking_id, MAX(created_at) as max_date
         FROM chat_messages
         WHERE booking_id IN (${placeholders})
         GROUP BY booking_id
       ) latest ON cm.booking_id = latest.booking_id AND cm.created_at = latest.max_date`,
      bookingIds
    );
    return rows;
  }
};

module.exports = ChatMessage;

