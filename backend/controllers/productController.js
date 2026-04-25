const Product = require('../models/product');
const mongoose = require('mongoose');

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

function pick(obj, allowed) {
    const out = {};
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined) {
            out[key] = obj[key];
        }
    }
    return out;
}

// Get all products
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
        return res.status(400).json({ message: 'Invalid minPrice' });
    }
    if (maxPriceProvided && maxPrice === undefined) {
        return res.status(400).json({ message: 'Invalid maxPrice' });
    }
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        return res.status(400).json({ message: 'minPrice cannot be greater than maxPrice' });
    }

    const page = clampInt(req.query.page, { min: 1, max: 100000, fallback: 1 });
    const limit = clampInt(req.query.limit, { min: 1, max: 100, fallback: 24 });

    if (pageProvided && String(req.query.page).trim() !== '' && page === 1 && String(req.query.page) !== '1') {
        // clampInt fallback path (non-numeric) -> reject
        if (!Number.isFinite(parseInt(req.query.page, 10))) {
            return res.status(400).json({ message: 'Invalid page' });
        }
    }
    if (limitProvided && String(req.query.limit).trim() !== '' && limit === 24 && String(req.query.limit) !== '24') {
        if (!Number.isFinite(parseInt(req.query.limit, 10))) {
            return res.status(400).json({ message: 'Invalid limit' });
        }
    }

    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';

    const filter = {};

    if (q) {
        // Simple search without requiring text index
        filter.$or = [
            { name: { $regex: q, $options: 'i' } },
            { description: { $regex: q, $options: 'i' } },
            { category: { $regex: q, $options: 'i' } }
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
        return res.status(400).json({ message: 'Invalid sort' });
    }

    const sortSpec = sortMap[sort] || sortMap.newest;

    try {
        const total = await Product.countDocuments(filter);
        const pages = Math.max(1, Math.ceil(total / limit));
        const safePage = Math.min(page, pages);
        const skip = (safePage - 1) * limit;

        const items = await Product.find(filter).sort(sortSpec).skip(skip).limit(limit);

        // Backwards compatibility: if client didn't ask for paging/search, old UI expects an array
        const usedAdvancedQuery =
            Boolean(q || category || minPriceProvided || maxPriceProvided || pageProvided || limitProvided || sortProvided);

        if (!usedAdvancedQuery) {
            return res.status(200).json(await Product.find().sort({ createdAt: -1 }).limit(50));
        }

        return res.status(200).json({
            items,
            page: safePage,
            pages,
            total,
            limit
        });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load products' });
    }
};

// Get distinct categories
exports.getProductCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        const cleaned = categories
            .map(c => (typeof c === 'string' ? c.trim() : ''))
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b));
        return res.json(cleaned);
    } catch {
        return res.status(500).json({ message: 'Failed to load categories' });
    }
};

// Get single product by ID
exports.getProductById = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product id' });
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: 'Failed to load product' });
    }
};

// Create new product
exports.createProduct = async (req, res) => {
    const payload = pick(req.body || {}, [
        'name',
        'price',
        'originalPrice',
        'description',
        'category',
        'imageUrl'
    ]);
    const product = new Product(payload);
    try {
        const newProduct = await product.save();
        res.status(201).json(newProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product id' });
        }
        const payload = pick(req.body || {}, [
            'name',
            'price',
            'originalPrice',
            'description',
            'category',
            'imageUrl'
        ]);
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            payload,
            { new: true, runValidators: true }
        );
        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json(updatedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid product id' });
        }
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};