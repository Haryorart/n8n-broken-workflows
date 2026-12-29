// Every broken workflow must fail its tests, and every submitted solution must pass.
import { readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runChallenge } from '../lib/runner.mjs';

let failures = 0;
for (const name of readdirSync('challenges').sort()) {
  const challenge = await import(pathToFileURL(resolve('challenges', name, 'test.mjs')));
  try {
    await runChallenge(challenge, resolve('challenges', name, 'broken.json'));
    console.log(`FAIL  ${name}/broken.json passes its tests, so it is not broken`);
    failures++;
  } catch (error) {
    if (error.name === 'AssertionError') console.log(`ok    ${name} is broken as intended`);
    else { console.log(`FAIL  ${name}: ${error.message}`); failures++; }
  }
  const dir = resolve('solutions', name);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    try {
      await runChallenge(challenge, resolve(dir, file));
      console.log(`ok    ${name}/${file}`);
    } catch (error) {
      console.log(`FAIL  ${name}/${file}: ${error.message}`);
      failures++;
    }
  }
}
process.exit(failures ? 1 : 0);
