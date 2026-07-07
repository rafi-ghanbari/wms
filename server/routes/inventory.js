const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const authenticate = require('../middleware/auth');
const { validateInventory } = require('../middleware/validation');

router.post('/stock-in', authenticate, validateInventory, inventoryController.stockIn);
router.post('/stock-out', authenticate, validateInventory, inventoryController.stockOut);

module.exports = router;
