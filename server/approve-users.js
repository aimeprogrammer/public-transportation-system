const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'transport_company',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  connectTimeout: 10000
});

async function approveUsers() {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log('🔄 Approving pending users...\n');
    
    // Approve express_cargo and driver_noam
    const users = ['express_cargo', 'driver_noam'];
    
    for (const username of users) {
      const query = 'UPDATE users SET is_approved = TRUE WHERE username = ?';
      const [results] = await connection.execute(query, [username]);
      
      if (results.affectedRows > 0) {
        console.log(`✅ ${username} approved successfully (${results.affectedRows} row(s) updated)`);
      } else {
        console.log(`⚠️ ${username} not found in database`);
      }
    }
    
    // Verify approvals
    const verifyQuery = 'SELECT username, role, is_approved FROM users WHERE username IN (?, ?)';
    const [verifyResults] = await connection.execute(verifyQuery, ['express_cargo', 'driver_noam']);
    
    console.log('\n📋 Updated User Status:');
    verifyResults.forEach(user => {
      console.log(`   - ${user.username} (${user.role}): is_approved = ${user.is_approved ? '✅ TRUE' : '❌ FALSE'}`);
    });
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      connection.release();
    }
    await pool.end();
  }
}

approveUsers();
