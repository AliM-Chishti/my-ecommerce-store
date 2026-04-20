const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.disable('x-powered-by');
app.use(helmet({
    // Static site + API: avoid cross-origin embed restrictions surprises
    crossOriginEmbedderPolicy: false
}));

const allowedOrigins = (process.env.FRONTEND_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow same-origin / curl / server-to-server requests
        if (!origin) return callback(null, true);
        if (allowedOrigins.length === 0) return callback(new Error('CORS not configured'), false);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'), false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'X-Admin-Key'],
}));

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
}));

app.use(express.json({ limit: '50kb' }));   // Parse JSON bodies (limit to reduce abuse)
app.use(express.static('public'));          // Serve static frontend files

// Routes
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);

// General fallback for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

// Error handler (incl. CORS errors above)
app.use((err, req, res, next) => {
    if (!err) return next();
    const message = typeof err.message === 'string' ? err.message : 'Unexpected error';
    res.status(400).json({ message });
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});