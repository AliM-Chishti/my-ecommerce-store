const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { validateBody } = require('../middleware/zodValidate');
const { productCreateSchema, productUpdateSchema } = require('../validators');
const {
    getAllProducts,
    getProductCategories,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

router.get('/categories', getProductCategories);
router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.post('/', protect, adminOnly, validateBody(productCreateSchema), createProduct);
router.put('/:id', protect, adminOnly, validateBody(productUpdateSchema), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
