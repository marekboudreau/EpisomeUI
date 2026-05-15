import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

if (process.platform === 'win32') {
  try {
    execSync('taskkill /F /IM EpisomeUI.exe /T', { stdio: 'ignore' });
  } catch {
    // No running instance
  }
}

const exePath = path.join(process.cwd(), 'release', 'EpisomeUI.exe');
if (fs.existsSync(exePath)) {
  try {
    fs.unlinkSync(exePath);
  } catch {
    console.error('Close EpisomeUI.exe manually, then run npm run dist again.');
    process.exit(1);
  }
}
