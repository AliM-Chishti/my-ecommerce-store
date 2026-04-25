const Order = require('../models/Order');
const mongoose = require('mongoose');

function pick(obj, allowed) {
    const out = {};
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined) {
            out[key] = obj[key];
        }
    }
    return out;
}

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
const addOrderItems = async (req, res) => {
    try {
        const body = req.body || {};
        const orderItems = Array.isArray(body.orderItems) ? body.orderItems : [];
        const customer = body.customer && typeof body.customer === 'object' ? body.customer : {};
        const paymentMethod = typeof body.paymentMethod === 'string' ? body.paymentMethod : 'COD';
        const totalPrice = body.totalPrice;

        if (orderItems && orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        } else {
            const safeItems = orderItems.map((i) => ({
                ...pick(i || {}, ['name', 'qty', 'image', 'price']),
                product: i && typeof i.product === 'string' && mongoose.Types.ObjectId.isValid(i.product) ? i.product : undefined
            }));

            const order = new Order({
                orderItems: safeItems,
                customer: pick(customer, ['name', 'phone', 'email', 'address', 'city']),
                paymentMethod,
                totalPrice
            });

            const createdOrder = await order.save();
            res.status(201).json(createdOrder);
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get order by tracking ID
// @route   GET /api/orders/track/:id
// @access  Public
const getOrderByTrackingId = async (req, res) => {
    try {
        const trackingId = String(req.params.id || '');
        if (!/^TRK-[A-Z0-9]{6,32}$/.test(trackingId)) {
            return res.status(400).json({ message: 'Invalid tracking id' });
        }
        const order = await Order.findOne({ trackingId }).populate('orderItems.product', 'name');

        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { addOrderItems, getOrderByTrackingId };
