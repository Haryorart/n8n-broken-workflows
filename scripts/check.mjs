// Usage: npm run check -- <challenge-folder> [workflow.json]
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runChallenge } from '../lib/runner.mjs';

const [name, file] = process.argv.slice(2);
if (!name) {
  console.error('Usage: npm run check -- <challenge-folder> [workflow.json]');
  process.exit(2);
}
const dir = resolve('challenges', name);
const challenge = await import(pathToFileURL(resolve(dir, 'test.mjs')));
try {
  await runChallenge(challenge, resolve(file ?? `${dir}/broken.json`));
  console.log(`PASS  ${name}`);
} catch (error) {
  console.log(`FAIL  ${name}: ${error.message}`);
  process.exit(1);
}
