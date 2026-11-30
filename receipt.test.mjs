import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('接收端写入后断开仍能以提交号查询', { timeout: 5000 }, async () => {
  const directory = await mkdtemp(join(tmpdir(), 'local-receipt-'));
  const child = spawn(process.execPath, ['sink.mjs', '0', join(directory, 'receipt.json'), 'east']);
  try {
    const [[line]] = await Promise.all([once(child.stdout, 'data')]);
    const endpoint = 'http://127.0.0.1:' + line.toString().trim();
    const send = (path, method, value) => fetch(endpoint + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(value)
    });
    const mode = await send('/lab/mode', 'PUT', { mode: 'drop-after-write' });
    assert.equal(mode.status, 200);
    await assert.rejects(send('/records', 'POST', { id: 'wire-probe', payload: { item: 31 } }));
    const receipt = await fetch(endpoint + '/receipts/wire-probe');
    assert.equal(receipt.status, 200);
    assert.deepEqual((await receipt.json()).payload, { item: 31 });
    assert.equal((await fetch(endpoint + '/receipts/other')).status, 404);
    assert.equal((await send('/lab/mode', 'PUT', { mode: 'normal' })).status, 200);
    assert.equal((await send('/displays/heat-701', 'PUT', { id: 'wire-probe' })).status, 200);
    const display = await fetch(endpoint + '/displays/heat-701').then(r => r.json());
    assert.equal(display.displayed, 'wire-probe');
    assert.equal((await send('/displays/heat-701', 'PUT', { id: null })).status, 200);
    const cleared = await fetch(endpoint + '/displays/heat-701').then(r => r.json());
    assert.equal(cleared.displayed, null);
    assert.equal((await fetch(endpoint + '/receipts/wire-probe')).status, 200);
  } finally {
    child.kill();
    await once(child, 'exit');
    await rm(directory, { recursive: true, force: true });
  }
});
