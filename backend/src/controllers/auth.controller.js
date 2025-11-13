const pool = require('../config/db.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const JWT_EXPIRY = '8h';

exports.register = async (req, res) => {
  try {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'name, email and password required' });

  // Use a dedicated auth table to avoid colliding with any existing `users` table
  // that may use different column names (UserID/Username, etc.). The table
  // `auth_users` is created at startup in db.js.
  const [exists] = await pool.query('SELECT id FROM auth_users WHERE email = ?', [email]);
  if (exists.length) return res.status(409).json({ message: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query('INSERT INTO auth_users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [name, email, hash, role || 'officer']);

  const user = { id: result.insertId, name, email, role: role || 'officer' };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: JWT_EXPIRY });
    res.status(201).json({ message: 'Registered', user, token });
  } catch (err) {
    console.error('Auth register error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};

exports.login = async (req, res) => {
  try {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email and password required' });

  // Authenticate against auth_users table
  const [rows] = await pool.query('SELECT id, name, email, password_hash, role FROM auth_users WHERE email = ?', [email]);
  if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

  const u = rows[0];
    const ok = await bcrypt.compare(password, u.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const user = { id: u.id, name: u.name, email: u.email, role: u.role };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: JWT_EXPIRY });
    res.status(200).json({ message: 'Authenticated', user, token });
  } catch (err) {
    console.error('Auth login error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
};

// simple middleware to protect routes
// Allows ANY authenticated user (no role check)
exports.authenticate = (req, res, next) => {
  const auth = req.headers.authorization || '';
  const m = auth.match(/^Bearer (.+)$/);
  if (!m) {
    console.log('❌ Authentication failed: No Bearer token found');
    return res.status(401).json({ message: 'Missing token' });
  }
  const token = m[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // Ensure user has a role (default to 'officer' if missing)
    if (!payload.role) {
      payload.role = 'officer';
    }
    req.user = payload;
    console.log(`✅ Authenticated user: ${payload.email || payload.name} (role: ${payload.role})`);
    next();
  } catch (err) {
    console.log('❌ Authentication failed: Invalid token', err.message);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// authorize by role (e.g., 'admin') — allows multiple roles via array
exports.authorize = (roleOrRoles) => (req, res, next) => {
  const roles = Array.isArray(roleOrRoles) ? roleOrRoles : [roleOrRoles];
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Not authenticated' });
  if (roles.includes(user.role)) return next();
  return res.status(403).json({ message: 'Forbidden: insufficient role' });
};
