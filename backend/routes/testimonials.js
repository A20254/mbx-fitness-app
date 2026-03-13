import { Router } from 'express';
import pool from '../db/config.js';

const router = Router();

// GET /api/testimonials - Get all active testimonials
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, role, image_url, quote, stars FROM testimonials WHERE is_active = true ORDER BY created_at DESC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error('Error fetching testimonials:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch testimonials' });
    }
});

export default router;
