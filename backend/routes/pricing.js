import { Router } from 'express';
import pool from '../db/config.js';

const router = Router();

// GET /api/pricing - Get all active pricing plans with features
router.get('/', async (req, res) => {
    try {
        const plansResult = await pool.query(
            `SELECT p.id, p.name, p.price, p.period, p.description, p.is_popular, p.button_text,
                    COALESCE(json_agg(f.feature ORDER BY f.sort_order ASC) FILTER (WHERE f.feature IS NOT NULL), '[]') as features
             FROM pricing_plans p
             LEFT JOIN plan_features f ON p.id = f.plan_id
             WHERE p.is_active = true
             GROUP BY p.id
             ORDER BY p.sort_order ASC`
        );

        const plans = plansResult.rows;

        res.json({ success: true, data: plans });
    } catch (err) {
        console.error('Error fetching pricing plans:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch pricing plans' });
    }
});

// GET /api/pricing/:id - Get a single pricing plan
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const planResult = await pool.query(
            'SELECT id, name, price, period, description, is_popular, button_text FROM pricing_plans WHERE id = $1 AND is_active = true',
            [id]
        );

        if (planResult.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Plan not found' });
        }

        const plan = planResult.rows[0];
        const featuresResult = await pool.query(
            'SELECT feature FROM plan_features WHERE plan_id = $1 ORDER BY sort_order ASC',
            [plan.id]
        );
        plan.features = featuresResult.rows.map((f) => f.feature);

        res.json({ success: true, data: plan });
    } catch (err) {
        console.error('Error fetching pricing plan:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch pricing plan' });
    }
});

export default router;
