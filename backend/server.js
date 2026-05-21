const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to database
connectDB();

const app = express();

// Middleware
app.disable('x-powered-by');
app.use(helmet({
    // Static site + API: avoid cross-origin embed restrictions surprises
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false // Allow external images (picsum.photos, CDNs, etc.)
}));

const allowedOrigins = (process.env.FRONTEND_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow same-origin / curl / server-to-server requests
        if (!origin) return callback(null, true);
        if (allowedOrigins.length === 0) return callback(null, true); // fallback to open if not configured
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(null, false); // gracefully deny without throwing 500 errors
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Key'],
}));

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
}));

app.use(express.json({ limit: '50kb' }));   // Parse JSON bodies (limit to reduce abuse)

// Legacy static frontend (kept for now during migration)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Routes
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const authRoutes = require('./routes/authRoutes');

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/auth', authRoutes);

// 404 + error handling (API first)
app.use('/api', notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});