const mongoose = require('mongoose');
const crypto = require('crypto');

const orderSchema = new mongoose.Schema({
    customer: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String },
        address: { type: String, required: true },
        city: { type: String, required: true }
    },
    orderItems: [
        {
            name: { type: String, required: true },
            qty: { type: Number, required: true },
            image: { type: String, required: true },
            price: { type: Number, required: true },
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Product',
                required: true
            }
        }
    ],
    paymentMethod: {
        type: String,
        required: true,
        default: 'COD'
    },
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    isPaid: {
        type: Boolean,
        required: true,
        default: false
    },
    isDelivered: {
        type: Boolean,
        required: true,
        default: false
    },
    trackingId: {
        type: String,
        unique: true
    }
}, { timestamps: true });

// Pre-save hook to generate a random tracking ID if not set
orderSchema.pre('save', function(next) {
    if (!this.trackingId) {
        this.trackingId = 'TRK-' + crypto.randomBytes(6).toString('hex').toUpperCase();
    }
    next();
});

module.exports = mongoose.model('Order', orderSchema);
