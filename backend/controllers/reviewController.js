const Review = require('../models/Review');
const Product = require('../models/product');
const mongoose = require('mongoose');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function pick(obj, allowed) {
    const out = {};
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined) {
            out[key] = obj[key];
        }
    }
    return out;
}

async function recalcProductReviewStats(productId) {
    const oid = new mongoose.Types.ObjectId(productId);
    const stats = await Review.aggregate([
        { $match: { product: oid, isApproved: true } },
        {
            $group: {
                _id: '$product',
                rating: { $avg: '$rating' },
                numReviews: { $sum: 1 }
            }
        }
    ]);

    if (stats.length > 0) {
        await Product.findByIdAndUpdate(productId, {
            rating: stats[0].rating,
            numReviews: stats[0].numReviews
        });
    } else {
        await Product.findByIdAndUpdate(productId, {
            rating: 0,
            numReviews: 0
        });
    }
}

// GET /api/reviews/:productId
const getProductReviews = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
            return sendError(res, 400, 'Invalid product id', 'INVALID_ID');
        }
        const reviews = await Review.find({ product: req.params.productId, isApproved: true }).sort('-createdAt');
        return sendSuccess(res, 200, reviews);
    } catch (error) {
        return sendError(res, 500, 'Could not load reviews', 'SERVER_ERROR');
    }
};

// POST /api/reviews
const addReview = async (req, res) => {
    try {
        const body = req.validatedBody;
        const review = new Review({
            ...pick(body, ['product', 'customerName', 'location', 'rating', 'comment']),
            isApproved: false
        });

        const createdReview = await review.save();
        return sendSuccess(
            res,
            201,
            createdReview,
            'Thanks! Your review was submitted and will appear after moderation.'
        );
    } catch (error) {
        return sendError(res, 500, 'Could not submit review', 'SERVER_ERROR');
    }
};

// PATCH /api/reviews/:reviewId/approval — admin toggles moderation flag
const setReviewApproval = async (req, res) => {
    try {
        const { reviewId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return sendError(res, 400, 'Invalid review id', 'INVALID_ID');
        }

        const review = await Review.findById(reviewId);
        if (!review) {
            return sendError(res, 404, 'Review not found', 'NOT_FOUND');
        }

        review.isApproved = Boolean(req.validatedBody.isApproved);
        await review.save();
        await recalcProductReviewStats(review.product);

        return sendSuccess(res, 200, review, 'Review moderation updated.');
    } catch (error) {
        return sendError(res, 500, 'Could not update review', 'SERVER_ERROR');
    }
};

module.exports = { getProductReviews, addReview, setReviewApproval };
