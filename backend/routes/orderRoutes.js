const express = require('express');
const router = express.Router();
const { addOrderItems, getOrderByTrackingId } = require('../controllers/orderController');

router.post('/', addOrderItems);
router.get('/track/:id', getOrderByTrackingId);

module.exports = router;
