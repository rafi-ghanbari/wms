const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authenticate = require('../middleware/auth');
const { validateProduct } = require('../middleware/validation');

router.get('/', authenticate, productController.getAllProducts);
router.get('/categories', authenticate, productController.getCategories);
router.get('/:id', authenticate, productController.getProductById);
router.post('/', authenticate, validateProduct, productController.createProduct);
router.put('/:id', authenticate, validateProduct, productController.updateProduct);
router.delete('/:id', authenticate, productController.deleteProduct);

module.exports = router;
