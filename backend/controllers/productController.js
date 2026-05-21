const Product = require('../models/product');
const mongoose = require('mongoose');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { escapeRegex } = require('../utils/escapeRegex');

function isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
}

function toNumber(value) {
    if (value === undefined || value === null || value === '') return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
}

function clampInt(value, { min, max, fallback }) {
    const n = parseInt(value, 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
}

function isProvided(q, key) {
    return Object.prototype.hasOwnProperty.call(q, key) && q[key] !== undefined;
}

exports.getAllProducts = async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

    const minPriceProvided = isProvided(req.query, 'minPrice');
    const maxPriceProvided = isProvided(req.query, 'maxPrice');
    const pageProvided = isProvided(req.query, 'page');
    const limitProvided = isProvided(req.query, 'limit');
    const sortProvided = isProvided(req.query, 'sort');

    const minPrice = toNumber(req.query.minPrice);
    const maxPrice = toNumber(req.query.maxPrice);

    if (minPriceProvided && minPrice === undefined) {
        return sendError(res, 400, 'Invalid minPrice', 'VALIDATION');
    }
    if (maxPriceProvided && maxPrice === undefined) {
        return sendError(res, 400, 'Invalid maxPrice', 'VALIDATION');
    }
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        return sendError(res, 400, 'minPrice cannot be greater than maxPrice', 'VALIDATION');
    }

    const page = clampInt(req.query.page, { min: 1, max: 100000, fallback: 1 });
    const limit = clampInt(req.query.limit, { min: 1, max: 100, fallback: 24 });

    if (pageProvided && String(req.query.page).trim() !== '' && page === 1 && String(req.query.page) !== '1') {
        if (!Number.isFinite(parseInt(req.query.page, 10))) {
            return sendError(res, 400, 'Invalid page', 'VALIDATION');
        }
    }
    if (limitProvided && String(req.query.limit).trim() !== '' && limit === 24 && String(req.query.limit) !== '24') {
        if (!Number.isFinite(parseInt(req.query.limit, 10))) {
            return sendError(res, 400, 'Invalid limit', 'VALIDATION');
        }
    }

    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';

    const filter = {};

    if (q) {
        const safe = escapeRegex(q);
        filter.$or = [
            { name: { $regex: safe, $options: 'i' } },
            { description: { $regex: safe, $options: 'i' } },
            { category: { $regex: safe, $options: 'i' } }
        ];
    }
    if (category) {
        filter.category = category;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};
        if (minPrice !== undefined) filter.price.$gte = minPrice;
        if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    const sortMap = {
        newest: { createdAt: -1 },
        oldest: { createdAt: 1 },
        price_asc: { price: 1 },
        price_desc: { price: -1 },
        rating_desc: { rating: -1, numReviews: -1 }
    };

    if (sortProvided && !sortMap[sort]) {
        return sendError(res, 400, 'Invalid sort', 'VALIDATION');
    }

    const sortSpec = sortMap[sort] || sortMap.newest;

    try {
        const total = await Product.countDocuments(filter);
        const pages = Math.max(1, Math.ceil(total / limit));
        const safePage = Math.min(page, pages);
        const skip = (safePage - 1) * limit;

        const items = await Product.find(filter).sort(sortSpec).skip(skip).limit(limit);

        const usedAdvancedQuery =
            Boolean(q || category || minPriceProvided || maxPriceProvided || pageProvided || limitProvided || sortProvided);

        if (!usedAdvancedQuery) {
            const list = await Product.find().sort({ createdAt: -1 }).limit(50);
            return sendSuccess(res, 200, list);
        }

        return sendSuccess(res, 200, {
            items,
            page: safePage,
            pages,
            total,
            limit
        });
    } catch (error) {
        return sendError(res, 500, 'Failed to load products', 'SERVER_ERROR');
    }
};

exports.getProductCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        const cleaned = categories
            .map((c) => (typeof c === 'string' ? c.trim() : ''))
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b));
        return sendSuccess(res, 200, cleaned);
    } catch {
        return sendError(res, 500, 'Failed to load categories', 'SERVER_ERROR');
    }
};

exports.getProductById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return sendError(res, 400, 'Invalid product id', 'INVALID_ID');
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return sendError(res, 404, 'Product not found', 'NOT_FOUND');
        }
        return sendSuccess(res, 200, product);
    } catch (error) {
        return sendError(res, 500, 'Failed to load product', 'SERVER_ERROR');
    }
};

exports.createProduct = async (req, res) => {
    const product = new Product(req.validatedBody);
    try {
        const newProduct = await product.save();
        return sendSuccess(res, 201, newProduct);
    } catch (error) {
        return sendError(res, 400, error.message || 'Could not create product', 'VALIDATION_ERROR');
    }
};

exports.updateProduct = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return sendError(res, 400, 'Invalid product id', 'INVALID_ID');
        }
        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.validatedBody, {
            new: true,
            runValidators: true
        });
        if (!updatedProduct) {
            return sendError(res, 404, 'Product not found', 'NOT_FOUND');
        }
        return sendSuccess(res, 200, updatedProduct);
    } catch (error) {
        return sendError(res, 400, error.message || 'Could not update product', 'VALIDATION_ERROR');
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return sendError(res, 400, 'Invalid product id', 'INVALID_ID');
        }
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return sendError(res, 404, 'Product not found', 'NOT_FOUND');
        }
        return sendSuccess(res, 200, { deleted: true }, 'Product deleted successfully');
    } catch (error) {
        return sendError(res, 500, error.message || 'Could not delete product', 'SERVER_ERROR');
    }
};
