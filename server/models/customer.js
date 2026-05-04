const { pool, withTransaction } = require('../config/db');

const Customer = {
  // Create a new customer profile
  create: async (customer) => {
    return withTransaction(async (connection) => {
      const [result] = await connection.execute(
        'INSERT INTO customers (user_id, first_name, last_name, phone, address) VALUES (?, ?, ?, ?, ?)',
        [customer.user_id, customer.first_name, customer.last_name, customer.phone, customer.address]
      );
      return result.insertId;
    });
  },

  // Find customer by user_id
  findByUserId: async (userId) => {
    try {
      const [rows] = await pool.execute('SELECT * FROM customers WHERE user_id = ?', [userId]);
      if (!rows || rows.length === 0) {
        return null;
      }
      return rows[0];
    } catch (error) {
      console.error('Database error in findByUserId:', error);
      throw new Error('Failed to fetch customer profile due to a database error.');
    }
  },

  // Find customer by id
  findById: async (id) => {
    const [rows] = await pool.execute('SELECT * FROM customers WHERE id = ?', [id]);
    return rows[0];
  },

  // Update customer profile
  updateProfile: async (userId, updates = {}) => {
    return withTransaction(async (connection) => {
      const [rows] = await connection.execute('SELECT * FROM customers WHERE user_id = ?', [userId]);
      if (!rows || rows.length === 0) {
        throw new Error('Customer not found');
      }

      const fieldsToUpdate = [];
      const values = [];
      const updateFields = ['first_name', 'last_name', 'phone', 'address'];

      updateFields.forEach(field => {
        if (updates[field] !== undefined && updates[field] !== null) {
          fieldsToUpdate.push(`${field} = ?`);
          values.push(updates[field]);
        }
      });

      if (fieldsToUpdate.length === 0) {
        return true;
      }

      values.push(userId);
      const query = `UPDATE customers SET ${fieldsToUpdate.join(', ')} WHERE user_id = ?`;
      const [result] = await connection.execute(query, values);
      return result.affectedRows > 0;
    }).catch(error => {
      console.error('Database error in updateProfile:', error);
      throw error;
    });
  }
};

module.exports = Customer;

