import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const winVenvPython = join(root, 'backend', '.venv', 'Scripts', 'python.exe');
const posixVenvPython = join(root, 'backend', '.venv', 'bin', 'python');
const pythonBin = existsSync(winVenvPython)
  ? winVenvPython
  : existsSync(posixVenvPython)
    ? posixVenvPython
    : 'python';

const children = [
  spawn(pythonBin, ['-m', 'uvicorn', 'main:app', '--app-dir', 'backend', '--host', '127.0.0.1', '--port', '8000'], {
    stdio: 'inherit',
  }),
  spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }),
];

function shutdown() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
