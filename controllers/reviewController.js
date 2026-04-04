const Review = require('../models/Review');
const Product = require('../models/product');

// @desc    Get reviews for a product
// @route   GET /api/reviews/:productId
// @access  Public
const getProductReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ product: req.params.productId, isApproved: true }).sort('-createdAt');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add review
// @route   POST /api/reviews
// @access  Public
const addReview = async (req, res) => {
    try {
        const { product, customerName, location, rating, comment } = req.body;
        
        const review = new Review({
            product,
            customerName,
            location,
            rating,
            comment
        });

        const createdReview = await review.save();

        // Update product statistics
        const reviews = await Review.find({ product });
        const numReviews = reviews.length;
        const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

        await Product.findByIdAndUpdate(product, {
            rating: avgRating,
            numReviews
        });

        res.status(201).json(createdReview);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getProductReviews, addReview };
