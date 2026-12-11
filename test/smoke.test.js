import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

async function startApp(t) {
  const server = createApp();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    return new Promise((resolve) => server.close(resolve));
  });
  const { port } = server.address();
  return `http://127.0.0.1:${port}`;
}

test('GET /products возвращает товары с остатками', async (t) => {
  const baseUrl = await startApp(t);

  const res = await fetch(`${baseUrl}/products`);

  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), [{ sku: 'SKU-42', stock: 3 }]);
});

test('POST /purchases покупает товар и уменьшает остаток', async (t) => {
  const baseUrl = await startApp(t);

  const res = await fetch(`${baseUrl}/purchases`, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer demo-token',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sku: 'SKU-42', qty: 1 }),
  });

  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { id: 1, sku: 'SKU-42', qty: 1 });

  const products = await (await fetch(`${baseUrl}/products`)).json();
  assert.deepEqual(products, [{ sku: 'SKU-42', stock: 2 }]);
});
