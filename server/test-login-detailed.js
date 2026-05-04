const http = require('http');

const API_BASE_URL = '127.0.0.1';
const API_PORT = 5000;

async function testLoginDetailed() {
  console.log('🔐 Detailed Login Test...\n');
  
  const testCases = [
    {
      description: 'Admin Login',
      username: 'admin',
      password: 'admin123'
    },
    {
      description: 'Company (express_cargo) Login',
      username: 'express_cargo',
      password: 'company123'
    }
  ];
  
  for (const testCase of testCases) {
    console.log(`Testing: ${testCase.description}`);
    console.log(`Username: ${testCase.username}, Password: ${testCase.password}\n`);
    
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
            
            console.log(`Status: ${res.statusCode}`);
            console.log(`Response:`, JSON.stringify(response, null, 2));
            console.log('---\n');
          } catch (error) {
            console.log(`Status: ${res.statusCode}`);
            console.log(`Response (raw): ${data}`);
            console.log('---\n');
          }
          
          resolve();
        });
      });
      
      req.on('error', (error) => {
        console.log(`Error: ${error.message}\n---\n`);
        resolve();
      });
      
      req.write(postData);
      req.end();
    });
  }
  
  console.log('✅ Test completed!');
  process.exit(0);
}

testLoginDetailed();
