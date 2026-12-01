const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { once } = require('node:events');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-that-is-long-enough-for-local-tests';

const { app, pool } = require('./server');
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
