const { pool } = require('../config/db');

const PaymentMethod = {
  // Create a new payment method
  create: async (payment) => {
    const [result] = await pool.execute(
      'INSERT INTO payment_methods (customer_id, type, card_holder, last_four, expiry_month, expiry_year, is_default) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [payment.customer_id, payment.type, payment.card_holder, payment.last_four, payment.expiry_month, payment.expiry_year, payment.is_default]
    );
    return result.insertId;
  },

  // Find payment method by id
  findById: async (id) => {
    const [rows] = await pool.execute('SELECT * FROM payment_methods WHERE id = ?', [id]);
    return rows[0];
  },

  // Get all payment methods for a customer
  getByCustomerId: async (customerId) => {
    const [rows] = await pool.execute(
      'SELECT * FROM payment_methods WHERE customer_id = ? ORDER BY is_default DESC, created_at DESC',
      [customerId]
    );
    return rows;
  },

  // Update payment method
  update: async (id, updates) => {
    const fieldsToUpdate = [];
    const values = [];

    ['card_holder', 'last_four', 'expiry_month', 'expiry_year', 'is_default'].forEach(field => {
      if (updates[field] !== undefined) {
        fieldsToUpdate.push(`${field} = ?`);
        values.push(updates[field]);
      }
    });

    if (fieldsToUpdate.length === 0) return false;

    values.push(id);
    const query = `UPDATE payment_methods SET ${fieldsToUpdate.join(', ')} WHERE id = ?`;
    const [result] = await pool.execute(query, values);
    return result.affectedRows > 0;
  },

  // Delete payment method
  delete: async (id) => {
    const [result] = await pool.execute('DELETE FROM payment_methods WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  // Clear all defaults for a customer
  clearDefaults: async (customerId) => {
    const [result] = await pool.execute(
      'UPDATE payment_methods SET is_default = FALSE WHERE customer_id = ?',
      [customerId]
    );
    return result.affectedRows > 0;
  },

  // Set default payment method
  setDefault: async (id, customerId) => {
    await PaymentMethod.clearDefaults(customerId);
    const [result] = await pool.execute(
      'UPDATE payment_methods SET is_default = TRUE WHERE id = ? AND customer_id = ?',
      [id, customerId]
    );
    return result.affectedRows > 0;
  }
};

module.exports = PaymentMethod;

