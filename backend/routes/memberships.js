import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../db/config.js';

const router = Router();

// GET /api/memberships - List all membership signups
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT m.*, pp.name as plan_name, pp.price as plan_price
             FROM memberships m
             LEFT JOIN pricing_plans pp ON m.plan_id = pp.id
             ORDER BY m.created_at DESC`
        );
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error('Error fetching memberships:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch memberships.' });
    }
});

// POST /api/memberships - Create a new membership request
router.post(
    '/',
    [
        body('full_name').trim().notEmpty().withMessage('Full name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('phone').optional().trim(),
        body('plan_id').isInt({ min: 1 }).withMessage('Valid plan ID is required'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const { full_name, email, phone, plan_id } = req.body;

            // Check if email already exists
            const existingMember = await pool.query(
                'SELECT id FROM memberships WHERE email = $1',
                [email]
            );

            if (existingMember.rows.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'An account with this email already exists.',
                });
            }

            const result = await pool.query(
                'INSERT INTO memberships (full_name, email, phone, plan_id, status) VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at',
                [full_name, email, phone || null, plan_id, 'pending']
            );

            res.status(201).json({
                success: true,
                message: 'Welcome to MBX Fitness! Your membership request has been received.',
                data: { id: result.rows[0].id, created_at: result.rows[0].created_at },
            });
        } catch (err) {
            console.error('Error creating membership:', err);
            res.status(500).json({ success: false, message: 'Failed to process membership request.' });
        }
    }
);

export default router;
