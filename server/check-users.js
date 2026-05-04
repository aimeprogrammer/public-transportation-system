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

async function checkUsers() {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log('📊 Checking all users in database...\n');
    
    const [results] = await connection.execute('SELECT id, username, role, is_approved FROM users');
    
    if (results.length === 0) {
      console.log('❌ No users found in database. Need to initialize with test data.');
    } else {
      console.log('✅ Users in database:');
      results.forEach(user => {
        console.log(`   - ${user.id}: ${user.username} (${user.role}) - is_approved: ${user.is_approved}`);
      });
    }
    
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

checkUsers();
