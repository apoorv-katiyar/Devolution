import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { server } from './index.js';

let url;

before(async () => {
  await once(server.listen(0), 'listening');
  url = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('says hello', async () => {
  const response = await fetch(url);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /^Hello from /);
});

test('answers the health check of the cluster', async () => {
  assert.equal((await fetch(`${url}/healthz`)).status, 200);
});

test('does not know other addresses', async () => {
  assert.equal((await fetch(`${url}/other`)).status, 404);
});
