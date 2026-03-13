import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/config.js';

const router = Router();

// GET /api/tours - List all tour bookings
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM tour_bookings ORDER BY created_at DESC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error('Error fetching tour bookings:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch tour bookings.' });
    }
});

// PATCH /api/tours/:id - Update booking status
router.patch('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status.' });
        }
        const result = await pool.query(
            'UPDATE tour_bookings SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }
        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        console.error('Error updating tour booking:', err);
        res.status(500).json({ success: false, message: 'Failed to update booking.' });
    }
});

// POST /api/tours - Book a facility tour
router.post(
    '/',
    [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('phone').optional().trim(),
        body('preferred_date').optional().isDate().withMessage('Valid date required'),
        body('preferred_time').optional().trim(),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const { name, email, phone, preferred_date, preferred_time } = req.body;
            const result = await pool.query(
                'INSERT INTO tour_bookings (name, email, phone, preferred_date, preferred_time) VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at',
                [name, email, phone || null, preferred_date || null, preferred_time || null]
            );

            res.status(201).json({
                success: true,
                message: 'Tour booked successfully! We\'ll confirm your appointment shortly.',
                data: { id: result.rows[0].id, created_at: result.rows[0].created_at },
            });
        } catch (err) {
            console.error('Error booking tour:', err);
            res.status(500).json({ success: false, message: 'Failed to book tour. Please try again.' });
        }
    }
);

export default router;
