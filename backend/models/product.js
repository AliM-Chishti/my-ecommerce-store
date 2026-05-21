const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    originalPrice: {
        type: Number,
        default: 0
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    rating: {
        type: Number,
        default: 0
    },
    numReviews: {
        type: Number,
        default: 0
    },
    /** Optional variant labels (e.g. shoe sizes). Empty = single SKU in UI. */
    sizes: {
        type: [String],
        default: []
    },
    /** Optional inventory; omit on old documents = not tracked in UI. */
    countInStock: {
        type: Number,
        min: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);