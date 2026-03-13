import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/config.js';

const router = Router();

// POST /api/contact - Submit a contact message
router.post(
    '/',
    [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('phone').optional().trim(),
        body('message').trim().notEmpty().withMessage('Message is required'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const { name, email, phone, message } = req.body;
            const result = await pool.query(
                'INSERT INTO contact_messages (name, email, phone, message) VALUES ($1, $2, $3, $4) RETURNING id, created_at',
                [name, email, phone || null, message]
            );
            res.status(201).json({
                success: true,
                message: 'Thank you! Your message has been sent successfully. We\'ll be in touch soon.',
                data: { id: result.rows[0].id, created_at: result.rows[0].created_at },
            });
        } catch (err) {
            console.error('Error saving contact message:', err);
            res.status(500).json({ success: false, message: 'Failed to send message. Please try again.' });
        }
    }
);

// GET /api/contact - Get all contact messages (admin endpoint)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, email, phone, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC'
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error('Error fetching contact messages:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch messages' });
    }
});

export default router;
