const { getDatabase } = require('../config/database');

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

function queryOne(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const result = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return result;
}

exports.getTransactions = async (req, res) => {
  try {
    const db = await getDatabase();
    const { product_id, type, startDate, endDate, page = 1, limit = 50 } = req.query;

    let query = `
      SELECT t.*, p.name as product_name, p.code as product_code, p.unit as product_unit,
             u.username as performed_by_name
      FROM transactions t
      LEFT JOIN products p ON t.product_id = p.id
      LEFT JOIN users u ON t.performed_by = u.id
      WHERE 1=1
    `;
    let countQuery = `
      SELECT COUNT(*) as total
      FROM transactions t
      LEFT JOIN products p ON t.product_id = p.id
      LEFT JOIN users u ON t.performed_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (product_id) {
      query += ' AND t.product_id = ?';
      countQuery += ' AND t.product_id = ?';
      params.push(parseInt(product_id));
    }

    if (type && type !== 'all') {
      query += ' AND t.type = ?';
      countQuery += ' AND t.type = ?';
      params.push(type);
    }

    if (startDate) {
      query += ' AND t.created_at >= ?';
      countQuery += ' AND t.created_at >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND t.created_at <= ?';
      countQuery += ' AND t.created_at <= ?';
      params.push(endDate + ' 23:59:59');
    }

    const { total } = queryOne(db, countQuery, params);

    query += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const allParams = [...params, parseInt(limit), offset];

    const transactions = queryAll(db, query, allParams);

    res.json({
      transactions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
