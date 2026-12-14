import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

for (const file of readdirSync('src', { recursive: true })) {
  if (file.endsWith('.js')) execFileSync(process.execPath, ['--check', `src/${file}`], { stdio: 'inherit' });
}
console.log('Backend OK');
