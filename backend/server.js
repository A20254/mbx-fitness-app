import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import servicesRoutes from './routes/services.js';
import pricingRoutes from './routes/pricing.js';
import testimonialsRoutes from './routes/testimonials.js';
import contactRoutes from './routes/contact.js';
import membershipsRoutes from './routes/memberships.js';
import facilitiesRoutes from './routes/facilities.js';
import toursRoutes from './routes/tours.js';
import mediaRoutes from './routes/media.js';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 5000;

// ──────────────────────────────────────
// Middleware
// ──────────────────────────────────────

// Security headers — relax COEP/CORP so cross-origin video embeds work in dev
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
}));

// CORS - Allow React Vite dev server
app.use(
    cors({
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
        exposedHeaders: ['Content-Length', 'Content-Type'],
        credentials: true,
    })
);

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per 15 minutes
    message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// ──────────────────────────────────────
// API Routes
// ──────────────────────────────────────

app.use('/api/services', servicesRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/testimonials', testimonialsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/memberships', membershipsRoutes);
app.use('/api/facilities', facilitiesRoutes);
app.use('/api/tours', toursRoutes);
app.use('/api/media', mediaRoutes);

// Serve static uploaded media files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'MBX Fitness API is running! 💪',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.url} not found`,
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.stack);
    res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'production'
            ? 'Internal Server Error'
            : err.message,
    });
});

// ──────────────────────────────────────
// Start Server
// ──────────────────────────────────────

app.listen(PORT, () => {
    console.log('');
    console.log('╔═══════════════════════════════════════════════╗');
    console.log('║         🏋️  MBX FITNESS API SERVER  🏋️         ║');
    console.log('╠═══════════════════════════════════════════════╣');
    console.log(`║  🚀 Server running on port ${PORT}              ║`);
    console.log(`║  📡 API base: http://localhost:${PORT}/api       ║`);
    console.log(`║  🔗 Health:   http://localhost:${PORT}/api/health║`);
    console.log('╚═══════════════════════════════════════════════╝');
    console.log('');
    console.log('Available API Endpoints:');
    console.log('  GET  /api/services       - List all services');
    console.log('  GET  /api/pricing        - List all pricing plans');
    console.log('  GET  /api/testimonials   - List all testimonials');
    console.log('  GET  /api/facilities     - List all facilities');
    console.log('  POST /api/contact        - Submit contact message');
    console.log('  POST /api/memberships    - Join membership');
    console.log('  POST /api/tours          - Book a tour');
    console.log('  GET  /api/health         - Health check');
    console.log('');
});

export default app;
