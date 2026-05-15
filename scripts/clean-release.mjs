import fs from 'node:fs';
import path from 'node:path';

const releaseDir = path.join(process.cwd(), 'release');

if (!fs.existsSync(releaseDir)) {
  console.log('No release/ folder found, nothing to clean.');
  process.exit(0);
}

fs.rmSync(path.join(releaseDir, 'win-unpacked'), { recursive: true, force: true });

for (const name of fs.readdirSync(releaseDir)) {
  if (name.startsWith('builder-') && (name.endsWith('.yaml') || name.endsWith('.yml'))) {
    fs.rmSync(path.join(releaseDir, name), { force: true });
  }
}

const exe = fs.readdirSync(releaseDir).find((f) => f.endsWith('.exe'));
if (exe) {
  console.log(`Ready: release/${exe}`);
} else {
  console.warn('No .exe found in release/');
}
