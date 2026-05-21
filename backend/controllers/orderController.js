const Order = require('../models/Order');
const Product = require('../models/product');
const mongoose = require('mongoose');
const { computeShipping } = require('../constants/shipping');
const { sendSuccess, sendError } = require('../utils/apiResponse');

const PKR_EPS = 1;
const MAX_QTY_PER_LINE = 99;
const MAX_LINES = 50;

function pick(obj, allowed) {
    const out = {};
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined) {
            out[key] = obj[key];
        }
    }
    return out;
}

function normalizeCustomer(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    const phone = typeof raw.phone === 'string' ? raw.phone.trim() : '';
    const email = typeof raw.email === 'string' ? raw.email.trim() : '';
    const address = typeof raw.address === 'string' ? raw.address.trim() : '';
    const city = typeof raw.city === 'string' ? raw.city.trim() : '';

    if (name.length < 2) return { error: 'Please enter a valid full name (at least 2 characters).' };
    if (phone.length < 7) return { error: 'Please enter a valid phone number.' };
    if (address.length < 5) return { error: 'Please enter a complete delivery address.' };
    if (city.length < 2) return { error: 'Please enter a valid city.' };
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { error: 'Please enter a valid email address or leave it blank.' };
    }

    return {
        value: pick(
            { name, phone, email: email || undefined, address, city },
            ['name', 'phone', 'email', 'address', 'city']
        )
    };
}

function normalizePricing(body) {
    const p = body && typeof body.pricing === 'object' ? body.pricing : null;
    if (!p) return { error: 'A pricing quote is required (items subtotal, shipping, and total).' };

    const itemsSubtotal = Number(p.itemsSubtotal);
    const shippingPrice = Number(p.shippingPrice);
    const totalPrice = Number(p.totalPrice);

    if (!Number.isFinite(itemsSubtotal) || itemsSubtotal < 0) {
        return { error: 'Invalid items subtotal in pricing quote.' };
    }
    if (!Number.isFinite(shippingPrice) || shippingPrice < 0) {
        return { error: 'Invalid shipping amount in pricing quote.' };
    }
    if (!Number.isFinite(totalPrice) || totalPrice < 0) {
        return { error: 'Invalid total in pricing quote.' };
    }

    if (Math.abs(itemsSubtotal + shippingPrice - totalPrice) > PKR_EPS) {
        return { error: 'Subtotal, shipping, and total do not add up. Please refresh checkout and try again.' };
    }

    return { value: { itemsSubtotal, shippingPrice, totalPrice } };
}

const addOrderItems = async (req, res) => {
    try {
        const body = req.validatedBody;
        const orderItems = body.orderItems;
        const paymentMethodRaw =
            typeof body.paymentMethod === 'string' && body.paymentMethod.trim()
                ? body.paymentMethod.trim()
                : 'COD';

        if (orderItems.length === 0) {
            return sendError(res, 400, 'No order items', 'VALIDATION');
        }
        if (orderItems.length > MAX_LINES) {
            return sendError(res, 400, `Too many line items (max ${MAX_LINES})`, 'VALIDATION');
        }

        const allowedMethods = ['COD'];
        if (!allowedMethods.includes(paymentMethodRaw)) {
            return sendError(res, 400, 'Unsupported payment method', 'VALIDATION');
        }
        const paymentMethod = paymentMethodRaw;

        const customerResult = normalizeCustomer(body.customer);
        if (customerResult.error) {
            return sendError(res, 400, customerResult.error, 'VALIDATION');
        }

        const pricingResult = normalizePricing(body);
        if (pricingResult.error) {
            return sendError(res, 400, pricingResult.error, 'VALIDATION');
        }
        const clientQuote = pricingResult.value;

        const safeItems = [];
        let itemsPrice = 0;

        for (const item of orderItems) {
            if (!item || typeof item.product !== 'string' || !mongoose.Types.ObjectId.isValid(item.product)) {
                return sendError(res, 400, 'Invalid product ID in order items', 'VALIDATION');
            }

            const qty = parseInt(item.qty, 10);
            if (Number.isNaN(qty) || qty <= 0 || qty > MAX_QTY_PER_LINE) {
                return sendError(res, 400, `Invalid quantity for a line item (1–${MAX_QTY_PER_LINE})`, 'VALIDATION');
            }

            const product = await Product.findById(item.product);
            if (!product) {
                return sendError(
                    res,
                    404,
                    'One or more products are no longer available. Refresh your cart and try again.',
                    'NOT_FOUND'
                );
            }

            safeItems.push({
                name: product.name,
                qty,
                image: product.imageUrl,
                price: product.price,
                product: product._id
            });

            itemsPrice += product.price * qty;
        }

        if (Math.abs(itemsPrice - clientQuote.itemsSubtotal) > PKR_EPS) {
            return sendError(
                res,
                409,
                'Cart prices are out of date compared to the store. Return to the shop, refresh your cart, and try again.',
                'PRICE_MISMATCH'
            );
        }

        const shippingPrice = computeShipping(itemsPrice);
        if (Math.abs(shippingPrice - clientQuote.shippingPrice) > PKR_EPS) {
            return sendError(
                res,
                409,
                'Shipping quote is out of date. Refresh the checkout page and try again.',
                'SHIPPING_MISMATCH'
            );
        }

        const totalPrice = itemsPrice + shippingPrice;
        if (Math.abs(totalPrice - clientQuote.totalPrice) > PKR_EPS) {
            return sendError(res, 409, 'Order total mismatch. Refresh checkout and try again.', 'TOTAL_MISMATCH');
        }

        const order = new Order({
            orderItems: safeItems,
            customer: customerResult.value,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            totalPrice,
            paymentStatus: 'pending',
            isPaid: false
        });

        const createdOrder = await order.save();
        return sendSuccess(res, 201, createdOrder);
    } catch (error) {
        console.error('addOrderItems', error);
        return sendError(res, 500, 'Could not place your order. Please try again in a moment.', 'SERVER_ERROR');
    }
};

const getOrderByTrackingId = async (req, res) => {
    try {
        const trackingId = String(req.params.id || '');
        if (!/^TRK-[A-Z0-9]{6,32}$/.test(trackingId)) {
            return sendError(res, 400, 'Invalid tracking id', 'INVALID_TRACKING');
        }
        const order = await Order.findOne({ trackingId }).populate('orderItems.product', 'name');

        if (order) {
            return sendSuccess(res, 200, order);
        }
        return sendError(res, 404, 'Order not found', 'NOT_FOUND');
    } catch (error) {
        return sendError(res, 500, 'Could not load order', 'SERVER_ERROR');
    }
};

module.exports = { addOrderItems, getOrderByTrackingId };
