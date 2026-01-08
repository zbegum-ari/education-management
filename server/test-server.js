// Quick test script for server
import('http').then(({ default: http }) => {
  const options = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/health',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      console.log('Response:', data);
      process.exit(0);
    });
  });

  req.on('error', (e) => {
    console.error('Error:', e.message);
    console.log('\n⚠️  Server çalışmıyor. Lütfen aşağıdaki komutu çalıştırın:');
    console.log('   cd server && npm run dev');
    process.exit(1);
  });

  req.end();
});

