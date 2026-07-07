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

exports.getAllProducts = async (req, res) => {
  try {
    const db = await getDatabase();
    const { search, category, lowStock, page = 1, limit = 50 } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM products WHERE 1=1';
    const params = [];

    if (search) {
      const clause = ' AND (name LIKE ? OR code LIKE ? OR description LIKE ?)';
      query += clause;
      countQuery += clause;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (category && category !== 'all') {
      query += ' AND category = ?';
      countQuery += ' AND category = ?';
      params.push(category);
    }

    if (lowStock === 'true') {
      query += ' AND quantity <= min_stock';
      countQuery += ' AND quantity <= min_stock';
    }

    const { total } = queryOne(db, countQuery, params);

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const allParams = [...params, parseInt(limit), offset];

    const products = queryAll(db, query, allParams);

    res.json({
      products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const db = await getDatabase();
    const product = queryOne(db, 'SELECT * FROM products WHERE id = ?', [parseInt(req.params.id)]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const db = await getDatabase();
    const { name, code, description, category, price, quantity, min_stock, unit } = req.body;

    const existing = queryOne(db, 'SELECT id FROM products WHERE code = ?', [code]);
    if (existing) {
      return res.status(409).json({ message: 'A product with this code already exists' });
    }

    const qty = quantity || 0;
    db.run(
      'INSERT INTO products (name, code, description, category, price, quantity, min_stock, unit, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name.trim(), code.trim(), description || '', category || 'General', price || 0, qty, min_stock !== undefined ? min_stock : 10, unit || 'pcs', req.user.id]
    );

    const lastId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
    const product = queryOne(db, 'SELECT * FROM products WHERE id = ?', [lastId]);

    // If initial quantity > 0, create a stock_in transaction
    if (qty > 0) {
      db.run(
        "INSERT INTO transactions (product_id, type, quantity, previous_qty, new_qty, notes, performed_by) VALUES (?, 'stock_in', ?, 0, ?, 'Initial stock', ?)",
        [product.id, qty, qty, req.user.id]
      );
    }

    saveDatabase();
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;
    const { name, code, description, category, price, min_stock, unit } = req.body;

    const product = queryOne(db, 'SELECT * FROM products WHERE id = ?', [parseInt(id)]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (code && code !== product.code) {
      const existing = queryOne(db, 'SELECT id FROM products WHERE code = ? AND id != ?', [code, parseInt(id)]);
      if (existing) {
        return res.status(409).json({ message: 'Another product with this code already exists' });
      }
    }

    db.run(
      'UPDATE products SET name = ?, code = ?, description = ?, category = ?, price = ?, min_stock = ?, unit = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [
        name || product.name,
        code || product.code,
        description !== undefined ? description : product.description,
        category || product.category,
        price !== undefined ? price : product.price,
        min_stock !== undefined ? min_stock : product.min_stock,
        unit || product.unit,
        parseInt(id)
      ]
    );

    saveDatabase();
    const updated = queryOne(db, 'SELECT * FROM products WHERE id = ?', [parseInt(id)]);
    res.json({ message: 'Product updated successfully', product: updated });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const db = await getDatabase();
    const { id } = req.params;

    const product = queryOne(db, 'SELECT * FROM products WHERE id = ?', [parseInt(id)]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    db.run('DELETE FROM transactions WHERE product_id = ?', [parseInt(id)]);
    db.run('DELETE FROM products WHERE id = ?', [parseInt(id)]);
    saveDatabase();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const db = await getDatabase();
    const categories = queryAll(db, 'SELECT DISTINCT category FROM products ORDER BY category');
    res.json(categories.map(c => c.category));
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
