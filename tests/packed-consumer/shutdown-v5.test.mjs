import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Run from a standalone consumer containing the packed v5 dependencies.
test('packed Providers SSR and real Cache allow Node to exit naturally', () => {
  const fixture = fileURLToPath(new URL('./smoke-v5.mjs', import.meta.url));
  const child = spawnSync(process.execPath, [fixture], { encoding: 'utf8', timeout: 15_000 });
  const output = `${child.stdout ?? ''}\n${child.stderr ?? ''}`;
  assert.ok(!child.error, `${child.error ?? ''}\n${output}`);
  assert.equal(child.signal, null, output);
  assert.equal(child.status, 0, output);
  assert.match(child.stdout, /^PACKED_V5_SMOKE_COMPLETE$/m, output);
  assert.match(child.stdout, /^PACKED_V5_BEFORE_EXIT$/m, output);
});
