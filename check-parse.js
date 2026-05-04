const fs = require('fs');
const parser = require('@babel/parser');
const code = fs.readFileSync('client/src/components/common/Notifications.js', 'utf8');
try {
  parser.parse(code, { sourceType: 'module', plugins: ['jsx'] });
  console.log('Babel parse OK');
} catch (e) {
  console.log('Babel parse error:', e.message);
}

