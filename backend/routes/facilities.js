import { Router } from 'express';
import pool from '../db/config.js';

const router = Router();

// GET /api/facilities - Get all active facilities
router.get('/', async (req, res) => {
    try {
        const facilitiesResult = await pool.query(
            'SELECT id, image_url, title, description FROM facilities WHERE is_active = true ORDER BY sort_order ASC'
        );

        const featuresResult = await pool.query(
            'SELECT feature FROM facility_features WHERE is_active = true ORDER BY sort_order ASC'
        );

        res.json({
            success: true,
            data: {
                facilities: facilitiesResult.rows,
                features: featuresResult.rows.map((f) => f.feature),
            },
        });
    } catch (err) {
        console.error('Error fetching facilities:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch facilities' });
    }
});

export default router;
