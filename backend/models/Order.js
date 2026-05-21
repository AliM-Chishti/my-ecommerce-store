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
    /** Sum of line items (from DB prices), excluding shipping */
    itemsPrice: {
        type: Number,
        required: true,
        min: 0
    },
    shippingPrice: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },
    /** Grand total: itemsPrice + shippingPrice (authoritative) */
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0
    },
    /**
     * Payment lifecycle — COD stays `pending` until fulfilled; Stripe will drive `processing`/`paid`/`failed`.
     */
    paymentStatus: {
        type: String,
        enum: ['pending', 'processing', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    /** Set when Stripe PaymentIntent is created (webhook + capture flow). */
    stripePaymentIntentId: {
        type: String,
        default: undefined
    },
    /** Optional: Stripe Checkout Session id for hosted checkout. */
    stripeCheckoutSessionId: {
        type: String,
        default: undefined
    },
    paidAt: {
        type: Date,
        default: undefined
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
