const { getDatabase, saveDatabase } = require('../config/database');

// Helper functions
function queryOne(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const result = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return result;
}

exports.stockIn = async (req, res) => {
  try {
    const db = await getDatabase();
    const { product_id, quantity, notes } = req.body;

    const product = queryOne(db, 'SELECT * FROM products WHERE id = ?', [product_id]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const previousQty = product.quantity;
    const newQty = previousQty + quantity;

    // Update product quantity
    db.run('UPDATE products SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newQty, product_id]);

    // Record transaction
    db.run(
      "INSERT INTO transactions (product_id, type, quantity, previous_qty, new_qty, notes, performed_by) VALUES (?, 'stock_in', ?, ?, ?, ?, ?)",
      [product_id, quantity, previousQty, newQty, notes || '', req.user.id]
    );

    saveDatabase();
    const updatedProduct = queryOne(db, 'SELECT * FROM products WHERE id = ?', [product_id]);

    res.json({
      message: `Stock in recorded: +${quantity} ${updatedProduct.unit}`,
      product: updatedProduct,
      transaction: { type: 'stock_in', quantity, previous_qty: previousQty, new_qty: newQty }
    });
  } catch (error) {
    console.error('Stock in error:', error);
    res.status(500).json({ message: 'Server error during stock in' });
  }
};

exports.stockOut = async (req, res) => {
  try {
    const db = await getDatabase();
    const { product_id, quantity, notes } = req.body;

    const product = queryOne(db, 'SELECT * FROM products WHERE id = ?', [product_id]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const previousQty = product.quantity;
    if (quantity > previousQty) {
      return res.status(400).json({
        message: `Insufficient stock. Available: ${previousQty} ${product.unit}, Requested: ${quantity} ${product.unit}`
      });
    }

    const newQty = previousQty - quantity;

    // Update product quantity
    db.run('UPDATE products SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newQty, product_id]);

    // Record transaction
    db.run(
      "INSERT INTO transactions (product_id, type, quantity, previous_qty, new_qty, notes, performed_by) VALUES (?, 'stock_out', ?, ?, ?, ?, ?)",
      [product_id, quantity, previousQty, newQty, notes || '', req.user.id]
    );

    saveDatabase();
    const updatedProduct = queryOne(db, 'SELECT * FROM products WHERE id = ?', [product_id]);

    res.json({
      message: `Stock out recorded: -${quantity} ${updatedProduct.unit}`,
      product: updatedProduct,
      transaction: { type: 'stock_out', quantity, previous_qty: previousQty, new_qty: newQty }
    });
  } catch (error) {
    console.error('Stock out error:', error);
    res.status(500).json({ message: 'Server error during stock out' });
  }
};
