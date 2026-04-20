const express = require('express');
const router = express.Router();
const adminKey = require('../middleware/adminKey');
const {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.post('/', adminKey, createProduct);
router.put('/:id', adminKey, updateProduct);
router.delete('/:id', adminKey, deleteProduct);

module.exports = router;