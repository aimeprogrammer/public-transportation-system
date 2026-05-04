const bcrypt = require('bcrypt');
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
  dateStrings: true
});

async function verifyPasswords() {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log('🔐 Verifying password hashes...\n');
    
    // Get admin user
    const [adminRows] = await connection.execute('SELECT id, username, password FROM users WHERE username = ?', ['admin']);
    if (adminRows.length > 0) {
      const adminUser = adminRows[0];
      console.log('👤 Admin User:');
      console.log(`   Username: ${adminUser.username}`);
      console.log(`   Password Hash: ${adminUser.password.substring(0, 20)}...`);
      
      // Test password comparison
      const testPassword = 'admin123';
      const match = await bcrypt.compare(testPassword, adminUser.password);
      console.log(`   Test Password (${testPassword}): ${match ? '✅ MATCH' : '❌ NO MATCH'}\n`);
    }
    
    // Get express_cargo user
    const [companyRows] = await connection.execute('SELECT id, username, password, is_approved FROM users WHERE username = ?', ['express_cargo']);
    if (companyRows.length > 0) {
      const companyUser = companyRows[0];
      console.log('🏢 Company User (express_cargo):');
      console.log(`   Username: ${companyUser.username}`);
      console.log(`   Is Approved: ${companyUser.is_approved}`);
      console.log(`   Password Hash: ${companyUser.password.substring(0, 20)}...`);
      
      // Test password comparison
      const testPassword = 'company123';
      const match = await bcrypt.compare(testPassword, companyUser.password);
      console.log(`   Test Password (${testPassword}): ${match ? '✅ MATCH' : '❌ NO MATCH'}\n`);
    }
    
    // Get driver_noam user
    const [driverRows] = await connection.execute('SELECT id, username, password, is_approved FROM users WHERE username = ?', ['driver_noam']);
    if (driverRows.length > 0) {
      const driverUser = driverRows[0];
      console.log('🚛 Driver User (driver_noam):');
      console.log(`   Username: ${driverUser.username}`);
      console.log(`   Is Approved: ${driverUser.is_approved}`);
      console.log(`   Password Hash: ${driverUser.password.substring(0, 20)}...`);
      
      // Test password comparison
      const testPassword = 'driver123';
      const match = await bcrypt.compare(testPassword, driverUser.password);
      console.log(`   Test Password (${testPassword}): ${match ? '✅ MATCH' : '❌ NO MATCH'}\n`);
    }
    
    console.log('✅ Password verification completed!');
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

verifyPasswords();
