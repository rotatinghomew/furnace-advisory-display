import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('本地来源资料包含业务需要区分的事实', async () => {
    const data = JSON.parse(await readFile(new URL('./materials/line.json', import.meta.url), 'utf8'));
    assert.equal(data.batches[0].screens.length, 2);
    assert.equal(data.suggestions[0].batch, data.suggestions[1].batch);
    assert.notEqual(data.suggestions[0].device, data.suggestions[1].device);
    assert.equal(data.suggestions[0].build, data.suggestions[1].build);
    assert.notEqual(data.batches[0].area, data.batches[1].area);
});
