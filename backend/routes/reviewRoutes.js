const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { validateBody } = require('../middleware/zodValidate');
const { addReviewSchema, setReviewApprovalSchema } = require('../validators');
const { getProductReviews, addReview, setReviewApproval } = require('../controllers/reviewController');

const reviewCreateLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        const { sendError } = require('../utils/apiResponse');
        return sendError(res, 429, 'Too many review submissions. Please wait and try again.', 'RATE_LIMIT');
    }
});

router.patch(
    '/:reviewId/approval',
    protect,
    adminOnly,
    validateBody(setReviewApprovalSchema),
    setReviewApproval
);
router.post('/', reviewCreateLimiter, validateBody(addReviewSchema), addReview);
router.get('/:productId', getProductReviews);

module.exports = router;
