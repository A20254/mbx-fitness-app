import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/config.js';

const router = Router();

// GET /api/services - Get all active services
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, icon_name, title, description FROM services WHERE is_active = true ORDER BY sort_order ASC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error('Error fetching services:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch services' });
    }
});

// GET /api/services/:id - Get a single service
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'SELECT id, icon_name, title, description FROM services WHERE id = $1 AND is_active = true',
            [id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Service not found' });
        }
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        console.error('Error fetching service:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch service' });
    }
});

export default router;
