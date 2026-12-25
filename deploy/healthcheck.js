const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/todos',
  method: 'GET',
  timeout: 5000
};

const req = http.request(options, (res) => {
  if (res.statusCode === 200) {
    console.log('✓ Health check PASSED — server is running on port 3000');
    process.exit(0);
  } else {
    console.error(`✗ Health check FAILED — unexpected status: ${res.statusCode}`);
    process.exit(1);
  }
});

req.on('error', (err) => {
  console.error(`✗ Health check FAILED — could not connect: ${err.message}`);
  process.exit(1);
});

req.on('timeout', () => {
  console.error('✗ Health check FAILED — request timed out');
  req.destroy();
  process.exit(1);
});

req.end();
