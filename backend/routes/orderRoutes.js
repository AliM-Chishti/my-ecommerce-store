const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { validateBody } = require('../middleware/zodValidate');
const { createOrderSchema } = require('../validators');
const { addOrderItems, getOrderByTrackingId } = require('../controllers/orderController');

const orderCreateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        const { sendError } = require('../utils/apiResponse');
        return sendError(res, 429, 'Too many orders from this IP. Please wait and try again.', 'RATE_LIMIT');
    }
});

router.post('/', orderCreateLimiter, validateBody(createOrderSchema), addOrderItems);
router.get('/track/:id', getOrderByTrackingId);

module.exports = router;
