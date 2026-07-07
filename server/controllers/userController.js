const bcrypt = require('bcryptjs');
const { getDatabase, saveDatabase } = require('../config/database');

// Helper to get all rows from a query
function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Helper to get one row
function queryOne(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const result = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return result;
}

exports.getProfile = async (req, res) => {
  try {
    const db = await getDatabase();
    const user = queryOne(db, 'SELECT id, username, email, full_name, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const db = await getDatabase();
    const { username, email, full_name, current_password, new_password } = req.body;
    const userId = req.user.id;

    const user = queryOne(db, 'SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if username or email is taken by another user
    if (username && username !== user.username) {
      const existing = queryOne(db, 'SELECT id FROM users WHERE username = ? AND id != ?', [username, userId]);
      if (existing) {
        return res.status(409).json({ message: 'Username is already taken' });
      }
    }

    if (email && email !== user.email) {
      const existing = queryOne(db, 'SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);
      if (existing) {
        return res.status(409).json({ message: 'Email is already taken' });
      }
    }

    // Handle password change
    let hashedPassword = user.password;
    if (new_password) {
      if (!current_password) {
        return res.status(400).json({ message: 'Current password is required to set a new password' });
      }
      const isMatch = bcrypt.compareSync(current_password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
      if (new_password.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      }
      const salt = bcrypt.genSaltSync(10);
      hashedPassword = bcrypt.hashSync(new_password, salt);
    }

    db.run('UPDATE users SET username = ?, email = ?, full_name = ?, password = ? WHERE id = ?',
      [username || user.username, email || user.email, full_name !== undefined ? full_name : user.full_name, hashedPassword, userId]);

    saveDatabase();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: userId,
        username: username || user.username,
        email: email || user.email,
        full_name: full_name !== undefined ? full_name : user.full_name
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
