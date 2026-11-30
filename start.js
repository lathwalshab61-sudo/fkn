const { spawn } = require('child_process');
const path = require('path');

console.log('========================================================');
console.log('   Starting Forensic Knowledge Network (FKN) System    ');
console.log('========================================================\n');

const backend = spawn('node', [path.join(__dirname, 'backend', 'server.js')], {
  stdio: ['inherit', 'pipe', 'pipe'],
  env: { ...process.env, PORT: 5055 }
});

backend.stdout.on('data', (data) => {
  process.stdout.write(`[BACKEND] ${data}`);
});

backend.stderr.on('data', (data) => {
  process.stderr.write(`[BACKEND ERROR] ${data}`);
});

const frontend = spawn('node', [path.join(__dirname, 'frontend', 'server.js')], {
  stdio: ['inherit', 'pipe', 'pipe'],
  env: { ...process.env, PORT: 3030, BACKEND_PORT: 5055 }
});

frontend.stdout.on('data', (data) => {
  process.stdout.write(`[FRONTEND] ${data}`);
});

frontend.stderr.on('data', (data) => {
  process.stderr.write(`[FRONTEND ERROR] ${data}`);
});

backend.on('close', (code) => {
  console.log(`[BACKEND] Exited with code ${code}`);
  frontend.kill();
  process.exit(code || 0);
});

frontend.on('close', (code) => {
  console.log(`[FRONTEND] Exited with code ${code}`);
  backend.kill();
  process.exit(code || 0);
});

function handleExit() {
  console.log('\nShutting down servers...');
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', handleExit);
process.on('SIGTERM', handleExit);
