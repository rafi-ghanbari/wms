const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDatabase, saveDatabase } = require('../config/database');

exports.register = async (req, res) => {
  try {
    const db = await getDatabase();
    const { username, email, password, full_name } = req.body;

    // Check if user already exists
    const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?');
    existing.bind([email, username]);
    if (existing.step()) {
      existing.free();
      return res.status(409).json({ message: 'User with this email or username already exists' });
    }
    existing.free();

    // Hash password
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    // Insert user
    db.run('INSERT INTO users (username, email, password, full_name) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, full_name || '']);

    const lastId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

    // Generate token
    const token = jwt.sign(
      { id: lastId, username, email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    saveDatabase();

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: lastId, username, email, full_name: full_name || '' }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const db = await getDatabase();
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    stmt.bind([email]);
    if (!stmt.step()) {
      stmt.free();
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const user = stmt.getAsObject();
    stmt.free();

    // Verify password
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};
