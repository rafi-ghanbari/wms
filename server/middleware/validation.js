function validateRegistration(req, res, next) {
  const { username, email, password } = req.body;
  const errors = [];

  if (!username || username.trim().length < 3) {
    errors.push('Username must be at least 3 characters long');
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Please provide a valid email address');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
}

function validateProduct(req, res, next) {
  const { name, code } = req.body;
  const errors = [];

  if (!name || name.trim().length === 0) {
    errors.push('Product name is required');
  }

  if (!code || code.trim().length === 0) {
    errors.push('Product code is required');
  }

  if (req.body.price !== undefined && req.body.price < 0) {
    errors.push('Price cannot be negative');
  }

  if (req.body.quantity !== undefined && req.body.quantity < 0) {
    errors.push('Quantity cannot be negative');
  }

  if (req.body.min_stock !== undefined && req.body.min_stock < 0) {
    errors.push('Minimum stock cannot be negative');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
}

function validateInventory(req, res, next) {
  const { product_id, quantity } = req.body;
  const errors = [];

  if (!product_id) {
    errors.push('Product ID is required');
  }

  if (!quantity || quantity <= 0 || !Number.isInteger(quantity)) {
    errors.push('Quantity must be a positive integer');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
}

module.exports = { validateRegistration, validateProduct, validateInventory };
