const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { once } = require('node:events');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough-for-local-tests';

const { app, pool, validSignedAmount, invoiceTotalMatches } = require('./server');
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await pool.end();
});

test('business data endpoints reject requests without a bearer token', async () => {
  const response = await fetch(`${baseUrl}/api/coolers_available`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: 'Authentication required' });
});

test('login validates missing credentials before querying the database', async () => {
  const response = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: '', password: '' }),
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Enter a valid username and password.' });
});

test('registration rejects short passwords before querying the database', async () => {
  const response = await fetch(`${baseUrl}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'sample-user', password: 'short' }),
  });
  assert.equal(response.status, 400);
});

test('registration rejects passwords that exceed bcrypt UTF-8 byte limits', async () => {
  const response = await fetch(`${baseUrl}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'sample-user', password: '😀'.repeat(19) }),
  });
  assert.equal(response.status, 400);
});

test('JSON request bodies are capped at one megabyte', async () => {
  const response = await fetch(`${baseUrl}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'sample-user', password: 'long-enough-password', extra: 'x'.repeat(1_100_000) }),
  });
  assert.equal(response.status, 413);
});

test('invoice calculations preserve customer credit balances and reject inconsistent totals', () => {
  const items = [{ amount: 1000, quantity: 1 }];
  assert.equal(validSignedAmount(-500), true);
  assert.equal(invoiceTotalMatches(items, 500, -500), true);
  assert.equal(invoiceTotalMatches(items, 501, -500), false);
  assert.equal(validSignedAmount(2147483648), false);
});

test('invoice API rejects a submitted total that differs from line items plus prior balance', async () => {
  const token = jwt.sign({ sub: 'sample-user' }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '1h' });
  const response = await fetch(`${baseUrl}/api/saveFormDataAndDetails`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      invoiceNumber: 'INV-TEST-MISMATCH',
      formData: { customer_name: 'Sample Customer', shop_address: 'Sample Address', vehicle_number: 'TS00AA0000', date: '2026-12-02' },
      additionalDetailsList: [{ model_name: 'Cooler A', amount: 1000, quantity: 1 }],
      paidAmount: 0,
      overallTotalAmount: 1001,
      dueAmount: 0,
      purchased: false,
    }),
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invoice total must equal the line-item total plus the existing balance.' });
});
