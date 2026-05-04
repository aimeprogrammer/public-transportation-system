const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testLogins() {
  console.log('🔐 Testing Login with Approved Users...\n');
  
  const testCases = [
    {
      description: 'Company (express_cargo) - Now Approved',
      username: 'express_cargo',
      password: 'company123',
      role: 'company',
      shouldWork: true
    },
    {
      description: 'Driver (driver_noam) - Now Approved',
      username: 'driver_noam',
      password: 'driver123',
      role: 'driver',
      shouldWork: true
    },
    {
      description: 'Admin (control test)',
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      shouldWork: true
    },
    {
      description: 'Invalid Credentials - Wrong Password',
      username: 'express_cargo',
      password: 'wrongpassword',
      role: 'company',
      shouldWork: false
    },
    {
      description: 'Invalid Credentials - Non-existent User',
      username: 'nonexistent_user',
      password: 'anypassword',
      role: 'company',
      shouldWork: false
    }
  ];
  
  for (const testCase of testCases) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        username: testCase.username,
        password: testCase.password
      });
      
      if (response.status === 200 && response.data.token) {
        console.log(`✅ ${testCase.description}`);
        console.log(`   Status: ${response.status} OK`);
        console.log(`   Token: ${response.data.token.substring(0, 20)}...`);
        console.log(`   User Role: ${response.data.user.role}\n`);
      } else {
        console.log(`⚠️ ${testCase.description}`);
        console.log(`   Status: ${response.status}`);
        console.log(`   Message: ${response.data.message}\n`);
      }
    } catch (error) {
      if (error.response) {
        console.log(`❌ ${testCase.description}`);
        console.log(`   Status: ${error.response.status}`);
        console.log(`   Message: ${error.response.data?.message || 'Unknown error'}\n`);
      } else if (error.code === 'ECONNREFUSED') {
        console.log(`⚠️ Cannot connect to server at ${API_BASE_URL}`);
        console.log(`   Make sure the server is running with: npm run dev (from /server)\n`);
        break;
      } else {
        console.log(`❌ ${testCase.description}`);
        console.log(`   Error: ${error.message}\n`);
      }
    }
  }
  
  console.log('✅ Login tests completed!');
}

testLogins();
