const crypto = require('crypto');

// Express 4 does not catch errors in async functions -> wrap every async route
const ah = (fn) => (req, res, next) => fn(req, res, next).catch(next);

// Error with an HTTP status code, e.g. httpError(404, 'Order not found')
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// ---------- very simple sessions (kept in memory, reset when the server restarts) ----------
const sessions = new Map(); // token -> { type: 'customer', id } | { type: 'staff', role, name }

function createSession(data) {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, data);
  return token;
}

function readSession(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  return sessions.get(token);
}

function requireCustomer(req, res, next) {
  const s = readSession(req);
  if (!s || s.type !== 'customer') return res.status(401).json({ error: 'Please log in' });
  req.user = s;
  next();
}

function requireStaff(req, res, next) {
  const s = readSession(req);
  if (!s || s.type !== 'staff') return res.status(401).json({ error: 'Staff login required' });
  req.staff = s;
  next();
}

// Role check, used after requireStaff: allow('warehouse') = admin + warehouse.
// 401 = we do not know who you are, 403 = we know you, but your role cannot do this.
const allow = (...roles) => (req, res, next) => {
  if (req.staff.role === 'admin' || roles.includes(req.staff.role)) return next();
  res.status(403).json({ error: 'Your role has no access to this section' });
};

// "50%" must be searched as text, not as a LIKE pattern
const likePattern = (text) => '%' + String(text).trim().replace(/[\\%_]/g, '\\$&') + '%';

module.exports = { ah, httpError, createSession, readSession, requireCustomer, requireStaff, allow, likePattern };
