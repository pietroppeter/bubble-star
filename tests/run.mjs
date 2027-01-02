// Runs the tests side by side. tests/site.mjs needs the pages, and says so when they are not built.
import { spawn } from 'node:child_process';
const here = new URL('.', import.meta.url).pathname;
const codes = await Promise.all(['bubble', 'phone', 'plain', 'send', 'issues', 'kept', 'site'].map(name => new Promise(done =>
  spawn(process.execPath, [here + name + '.mjs'], { stdio: 'inherit' }).on('close', done))));
process.exit(codes.some(c => c) ? 1 : 0);
