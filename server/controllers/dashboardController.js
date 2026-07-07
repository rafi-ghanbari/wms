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

exports.getStats = async (req, res) => {
  try {
    const db = await getDatabase();

    const { totalProducts } = queryOne(db, 'SELECT COUNT(*) as totalProducts FROM products');
    const { totalValue } = queryOne(db, 'SELECT COALESCE(SUM(price * quantity), 0) as totalValue FROM products');
    const { totalItems } = queryOne(db, 'SELECT COALESCE(SUM(quantity), 0) as totalItems FROM products');
    const { lowStockCount } = queryOne(db, 'SELECT COUNT(*) as lowStockCount FROM products WHERE quantity <= min_stock');
    const { outOfStockCount } = queryOne(db, 'SELECT COUNT(*) as outOfStockCount FROM products WHERE quantity = 0');

    const recentTransactions = queryAll(db, `
      SELECT t.*, p.name as product_name, p.code as product_code, p.unit as product_unit,
             u.username as performed_by_name
      FROM transactions t
      LEFT JOIN products p ON t.product_id = p.id
      LEFT JOIN users u ON t.performed_by = u.id
      ORDER BY t.created_at DESC
      LIMIT 10
    `);

    const lowStockProducts = queryAll(db, `
      SELECT * FROM products
      WHERE quantity <= min_stock
      ORDER BY (quantity * 1.0 / CASE WHEN min_stock = 0 THEN 1 ELSE min_stock END) ASC
      LIMIT 10
    `);

    const stockMovement = queryAll(db, `
      SELECT
        DATE(created_at) as date,
        SUM(CASE WHEN type = 'stock_in' THEN quantity ELSE 0 END) as stock_in,
        SUM(CASE WHEN type = 'stock_out' THEN quantity ELSE 0 END) as stock_out
      FROM transactions
      WHERE created_at >= DATE('now', '-7 days')
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    const categoryDistribution = queryAll(db, `
      SELECT category, COUNT(*) as count, SUM(quantity) as total_quantity
      FROM products
      GROUP BY category
      ORDER BY count DESC
    `);

    res.json({
      totalProducts,
      totalValue,
      totalItems,
      lowStockCount,
      outOfStockCount,
      recentTransactions,
      lowStockProducts,
      stockMovement,
      categoryDistribution
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
