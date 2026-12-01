const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const log4js = require('log4js');

const app = express();
const port = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET || (isProduction ? '' : crypto.randomBytes(32).toString('hex'));
if (!jwtSecret) throw new Error('JWT_SECRET must be configured in production.');
if (Buffer.byteLength(jwtSecret, 'utf8') < 32) throw new Error('JWT_SECRET must contain at least 32 bytes.');
if (!process.env.JWT_SECRET && !isProduction) console.warn('JWT_SECRET is not set; local tokens will expire when the server restarts.');

const logger = log4js.getLogger();
const logDirectory = process.env.LOG_DIRECTORY || path.join(__dirname, 'logs');
fs.mkdirSync(logDirectory, { recursive: true });
log4js.configure({
  appenders: {
    file: { type: 'file', filename: path.join(logDirectory, `server-${new Date().toISOString().replace(/[:.]/g, '-')}.log`) },
    console: { type: 'console' },
  },
  categories: { default: { appenders: ['file', 'console'], level: isProduction ? 'info' : 'debug' } },
});

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'Coolers',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  connectTimeout: 10000,
});
const db = pool.promise();

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isProduction) res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});
app.use(express.json({ limit: '1mb' }));

function validText(value, maxLength = 255) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}
const MYSQL_INT_MIN = -2147483648;
const MYSQL_INT_MAX = 2147483647;
function validSignedAmount(value) {
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount >= MYSQL_INT_MIN && amount <= MYSQL_INT_MAX;
}
function validAmount(value) {
  return validSignedAmount(value) && Number(value) >= 0;
}
function invoiceTotalMatches(items, overallTotalAmount, previousBalance) {
  const calculatedTotal = items.reduce((total, item) => total + item.amount * item.quantity, Number(previousBalance));
  return validSignedAmount(calculatedTotal) && Number(overallTotalAmount) === calculatedTotal;
}
function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
}
function isPurchased(value) {
  return value === true || value === 'true' || value === '1' || value === 1;
}
function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
function authenticate(req, res, next) {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Authentication required' });
  try {
    req.user = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    return next();
  } catch (_) {
    return res.status(401).json({ error: 'Session is invalid or expired' });
  }
}

app.post('/api/register', asyncRoute(async (req, res) => {
  const { username, password } = req.body || {};
  if (!validText(username, 100) || !validPassword(password)) {
    return res.status(400).json({ error: 'Enter a username and a password of at least 8 characters and at most 72 UTF-8 bytes.' });
  }
  const cleanUsername = username.trim();
  const [existing] = await db.execute('SELECT username FROM authentication WHERE username = ? LIMIT 1', [cleanUsername]);
  if (existing.length) return res.status(409).json({ error: 'Username is already registered.' });
  const hashedPassword = await bcrypt.hash(password, 12);
  await db.execute('INSERT INTO authentication (username, password) VALUES (?, ?)', [cleanUsername, hashedPassword]);
  return res.status(201).json({ message: 'User registered successfully' });
}));

app.post('/api/login', asyncRoute(async (req, res) => {
  const { username, password } = req.body || {};
  if (!validText(username, 100) || typeof password !== 'string' || !password.length || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ error: 'Enter a valid username and password.' });
  }
  const [users] = await db.execute('SELECT username, password FROM authentication WHERE username = ? LIMIT 1', [username.trim()]);
  const user = users[0];
  const matches = user && await bcrypt.compare(password, user.password);
  if (!matches) return res.status(401).json({ error: 'Invalid username or password' });
  const token = jwt.sign({ sub: user.username }, jwtSecret, { algorithm: 'HS256', expiresIn: '8h' });
  return res.status(200).json({ message: 'Login successful', token });
}));

app.use('/api', authenticate);

app.get('/api/coolers_available', asyncRoute(async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM coolers_available ORDER BY model_name');
  return res.status(200).json(rows);
}));

app.get('/api/customerDetails', asyncRoute(async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM soldGoods ORDER BY date DESC, id DESC');
  return res.status(200).json(rows);
}));

app.get('/api/vendorDetails', asyncRoute(async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM purchasedGoods ORDER BY date DESC, id DESC');
  return res.status(200).json(rows);
}));

app.post('/api/add_coolers', asyncRoute(async (req, res) => {
  const { name, quantity } = req.body || {};
  if (!validText(name, 100) || !validAmount(quantity) || Number(quantity) <= 0) {
    return res.status(400).json({ error: 'Provide a cooler name and a positive whole-number quantity.' });
  }
  const cleanName = name.trim();
  const [existing] = await db.execute('SELECT quantity FROM coolers_available WHERE model_name = ? LIMIT 1', [cleanName]);
  if (!existing.length) {
    await db.execute('INSERT INTO coolers_available (model_name, quantity) VALUES (?, ?)', [cleanName, Number(quantity)]);
    return res.status(201).json({ message: 'Cooler added successfully' });
  }
  await db.execute('UPDATE coolers_available SET quantity = quantity + ? WHERE model_name = ?', [Number(quantity), cleanName]);
  return res.status(200).json({ message: 'Cooler quantity updated successfully' });
}));

app.post('/api/saveFormDataAndDetails', asyncRoute(async (req, res) => {
  const { invoiceNumber, formData, additionalDetailsList, paidAmount, overallTotalAmount, dueAmount, purchased: purchasedValue } = req.body || {};
  const purchased = isPurchased(purchasedValue);
  const { customer_name: customerName, shop_address: shopAddress, vehicle_number: vehicleNumber, date } = formData || {};
  if (!validText(invoiceNumber, 50) || !validText(customerName, 100) || !validText(shopAddress, 255) ||
      !validText(vehicleNumber, 20) || !validText(date, 10) || !Array.isArray(additionalDetailsList) ||
      additionalDetailsList.length === 0 || !validAmount(paidAmount) || !validSignedAmount(overallTotalAmount) ||
      (dueAmount !== null && dueAmount !== undefined && !validSignedAmount(dueAmount))) {
    return res.status(400).json({ error: 'Invoice data is incomplete or invalid.' });
  }
  const items = additionalDetailsList.map((item) => ({
    model_name: typeof item?.model_name === 'string' ? item.model_name.trim() : '',
    amount: Number(item?.amount),
    quantity: Number(item?.quantity),
  }));
  if (items.some((item) => !validText(item.model_name, 100) || !validAmount(item.amount) || !validAmount(item.quantity) || item.quantity <= 0)) {
    return res.status(400).json({ error: 'Each invoice item must have a model, nonnegative whole-number price, and positive whole-number quantity.' });
  }
  const previousBalance = dueAmount == null ? 0 : Number(dueAmount);
  if (!invoiceTotalMatches(items, overallTotalAmount, previousBalance)) {
    return res.status(400).json({ error: 'Invoice total must equal the line-item total plus the existing balance.' });
  }
  const resultingBalance = Number(overallTotalAmount) - Number(paidAmount);
  if (!validSignedAmount(resultingBalance)) {
    return res.status(400).json({ error: 'The resulting balance exceeds the supported range.' });
  }

  const connection = await pool.promise().getConnection();
  try {
    await connection.beginTransaction();
    for (const item of items) {
      const [stock] = await connection.execute('SELECT quantity FROM coolers_available WHERE model_name = ? FOR UPDATE', [item.model_name]);
      if (!stock.length) {
        if (!purchased) {
          await connection.rollback();
          return res.status(409).json({ error: `Cooler ${item.model_name} is not in inventory.` });
        }
        await connection.execute('INSERT INTO coolers_available (model_name, quantity) VALUES (?, ?)', [item.model_name, item.quantity]);
        continue;
      }
      const available = Number(stock[0].quantity);
      if (!purchased && available < item.quantity) {
        await connection.rollback();
        return res.status(409).json({ error: `Insufficient stock for ${item.model_name}. Available: ${available}.` });
      }
      await connection.execute(
        'UPDATE coolers_available SET quantity = quantity + ? WHERE model_name = ?',
        [purchased ? item.quantity : -item.quantity, item.model_name],
      );
    }

    const table = purchased ? 'purchasedGoods' : 'soldGoods';
    await connection.execute(
      `INSERT INTO ${table} (invoice_number, customer_name, shop_address, vehicle_number, date, additional_details_json, paidAmount, overallTotalAmount, dueAmount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [invoiceNumber, customerName.trim(), shopAddress.trim(), vehicleNumber.trim(), date, JSON.stringify(additionalDetailsList), Number(paidAmount), Number(overallTotalAmount), dueAmount == null ? null : Number(dueAmount)],
    );
    const balanceTable = purchased ? 'vendor_due' : 'customer_due';
    await connection.execute(
      `INSERT INTO ${balanceTable} (name, amount) VALUES (?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)`,
      [customerName.trim(), resultingBalance],
    );
    await connection.commit();
    return res.status(201).json({ message: 'Invoice saved successfully' });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Invoice number already exists.' });
    throw error;
  } finally {
    connection.release();
  }
}));

app.get('/api/get_amountDetails', asyncRoute(async (req, res) => {
  const { name, purchased } = req.query;
  if (!validText(name, 200)) return res.status(400).json({ error: 'A valid name is required.' });
  const table = isPurchased(purchased) ? 'vendor_due' : 'customer_due';
  const [rows] = await db.execute(`SELECT amount FROM ${table} WHERE name = ? LIMIT 1`, [name.trim()]);
  return res.status(200).json(rows[0] || { amount: 0 });
}));

app.get('/api/getDetailsByInvoiceNumber', asyncRoute(async (req, res) => {
  const { invoiceNumber, purchased } = req.query;
  if (!validText(invoiceNumber, 50)) return res.status(400).json({ error: 'A valid invoice number is required.' });
  const table = isPurchased(purchased) ? 'purchasedGoods' : 'soldGoods';
  const [rows] = await db.execute(`SELECT * FROM ${table} WHERE invoice_number = ? LIMIT 1`, [invoiceNumber]);
  if (!rows.length) return res.status(404).json({ message: 'No data found for the invoice number' });
  return res.status(200).json(rows);
}));

app.post('/api/updateDueAmount', asyncRoute(async (req, res) => {
  const { remainingAmount, name, purchased } = req.body || {};
  if (!validText(name, 200) || !validSignedAmount(remainingAmount)) {
    return res.status(400).json({ error: 'Provide a valid name and whole-number balance.' });
  }
  const table = isPurchased(purchased) ? 'vendor_due' : 'customer_due';
  await db.execute(`INSERT INTO ${table} (name, amount) VALUES (?, ?) ON DUPLICATE KEY UPDATE amount = VALUES(amount)`, [name.trim(), Number(remainingAmount)]);
  return res.status(200).json({ message: 'Balance updated successfully' });
}));

app.get('/api/get_due_data', asyncRoute(async (_req, res) => {
  const [[vendorData], [customerData]] = await Promise.all([
    db.query('SELECT * FROM vendor_due ORDER BY name'),
    db.query('SELECT * FROM customer_due ORDER BY name'),
  ]);
  return res.status(200).json({ vendorData, customerData });
}));

const frontendBuildDirectory = path.resolve(__dirname, '../frontend/build');
const frontendEntryPoint = path.join(frontendBuildDirectory, 'index.html');
if (fs.existsSync(frontendEntryPoint)) {
  app.use(express.static(frontendBuildDirectory, { maxAge: isProduction ? '1h' : 0 }));
  app.get('*', (req, res, next) => {
    if (req.path === '/api' || req.path.startsWith('/api/')) return next();
    return res.sendFile(frontendEntryPoint);
  });
}

app.use((err, _req, res, _next) => {
  logger.error('Request failed', err.message);
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large.' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  if (err.message === 'Origin is not allowed by CORS.') return res.status(403).json({ error: 'Origin is not allowed.' });
  return res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  const server = app.listen(port, () => logger.info(`Server is running on port ${port}`));
  function shutdown() {
    server.close(() => pool.end(() => process.exit(0)));
  }
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

module.exports = { app, pool, validSignedAmount, invoiceTotalMatches };
