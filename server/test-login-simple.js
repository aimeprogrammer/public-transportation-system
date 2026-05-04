const http = require('http');

const API_BASE_URL = '127.0.0.1';
const API_PORT = 5000;

async function testLogins() {
  console.log('🔐 Testing Login with Approved Users...\n');
  
  const testCases = [
    {
      description: 'Company (express_cargo) - Now Approved',
      username: 'express_cargo',
      password: 'company123',
      shouldWork: true
    },
    {
      description: 'Driver (driver_noam) - Now Approved',
      username: 'driver_noam',
      password: 'driver123',
      shouldWork: true
    },
    {
      description: 'Admin (control test)',
      username: 'admin',
      password: 'admin123',
      shouldWork: true
    },
    {
      description: 'Invalid Credentials - Wrong Password',
      username: 'express_cargo',
      password: 'wrongpassword',
      shouldWork: false
    },
    {
      description: 'Invalid Credentials - Non-existent User',
      username: 'nonexistent_user',
      password: 'anypassword',
      shouldWork: false
    }
  ];
  
  for (const testCase of testCases) {
    await new Promise((resolve) => {
      const postData = JSON.stringify({
        username: testCase.username,
        password: testCase.password
      });
      
      const options = {
        hostname: API_BASE_URL,
        port: API_PORT,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };
      
      const req = http.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            
            if (res.statusCode === 200 && response.token) {
              console.log(`✅ ${testCase.description}`);
              console.log(`   Status: ${res.statusCode} OK`);
              console.log(`   Token: ${response.token.substring(0, 20)}...`);
              console.log(`   User Role: ${response.user.role}\n`);
            } else {
              console.log(`⚠️ ${testCase.description}`);
              console.log(`   Status: ${res.statusCode}`);
              console.log(`   Message: ${response.message || 'Unknown response'}\n`);
            }
          } catch (error) {
            console.log(`❌ ${testCase.description}`);
            console.log(`   Error parsing response: ${error.message}\n`);
          }
          
          resolve();
        });
      });
      
      req.on('error', (error) => {
        console.log(`❌ ${testCase.description}`);
        console.log(`   Error: ${error.message}\n`);
        resolve();
      });
      
      req.write(postData);
      req.end();
    });
  }
  
  console.log('✅ Login tests completed!');
  process.exit(0);
}

testLogins();
