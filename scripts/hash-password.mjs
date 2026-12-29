// Prints the two secret values the app needs. Run it yourself: npm run hash-password
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';
import { hashPassword } from '../src/server/password.js';

if (!process.stdin.isTTY) {
  console.error('Run this in a terminal so the password can be typed privately.');
  process.exit(1);
}

const terminal = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let hidden = false;
terminal._writeToOutput = (text) => {
  if (!hidden) process.stdout.write(text);
};

const ask = (question) =>
  new Promise((resolve) => {
    hidden = false;
    terminal.question(question, (answer) => {
      process.stdout.write('\n');
      resolve(answer);
    });
    hidden = true;
  });

const password = await ask('New password (at least 12 characters): ');
const again = await ask('Type it again: ');
terminal.close();

if (password.length < 12 || password.length > 200) {
  console.error('Use between 12 and 200 characters. A few unrelated words work well.');
  process.exit(1);
}
if (password !== again) {
  console.error('The two passwords do not match.');
  process.exit(1);
}

console.log('\nAdd these lines to .env.local (and to Vercel):\n');
console.log(`OWNER_PASSWORD_HASH=${await hashPassword(password)}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString('base64url')}`);
