const pg = require('pg');
const pool = new pg.Pool({ host: 'localhost', port: 5432, user: 'postgres', password: '20254', database: 'mbx_fitness' });

async function fix() {
    // Delete duplicate testimonials (keep lowest ID per name)
    const delTestimonials = await pool.query(
        "DELETE FROM testimonials WHERE id NOT IN (SELECT MIN(id) FROM testimonials GROUP BY name)"
    );
    console.log('Deleted duplicate testimonials:', delTestimonials.rowCount);

    // Delete duplicate services (keep lowest ID per title)
    const delServices = await pool.query(
        "DELETE FROM services WHERE id NOT IN (SELECT MIN(id) FROM services GROUP BY title)"
    );
    console.log('Deleted duplicate services:', delServices.rowCount);

    // Delete duplicate pricing plans (keep lowest ID per name)
    const delPlans = await pool.query(
        "DELETE FROM pricing_plans WHERE id NOT IN (SELECT MIN(id) FROM pricing_plans GROUP BY name)"
    );
    console.log('Deleted duplicate pricing plans:', delPlans.rowCount);

    // Delete orphaned plan_features
    const delFeatures = await pool.query(
        "DELETE FROM plan_features WHERE plan_id NOT IN (SELECT id FROM pricing_plans)"
    );
    console.log('Deleted orphaned plan features:', delFeatures.rowCount);

    // Add unique constraints to prevent future duplicates
    try {
        await pool.query("ALTER TABLE services ADD CONSTRAINT services_title_unique UNIQUE (title)");
        console.log('Added unique constraint to services.title');
    } catch (e) {
        console.log('services.title unique constraint already exists or failed:', e.message);
    }

    try {
        await pool.query("ALTER TABLE pricing_plans ADD CONSTRAINT pricing_plans_name_unique UNIQUE (name)");
        console.log('Added unique constraint to pricing_plans.name');
    } catch (e) {
        console.log('pricing_plans.name unique constraint already exists or failed:', e.message);
    }

    // Add unique constraint to testimonials to prevent future duplicates
    try {
        await pool.query("ALTER TABLE testimonials ADD CONSTRAINT testimonials_name_unique UNIQUE (name)");
        console.log('Added unique constraint to testimonials.name');
    } catch (e) {
        console.log('testimonials.name unique constraint already exists or failed:', e.message);
    }

    // Verify
    const svc = await pool.query('SELECT id, title FROM services ORDER BY sort_order');
    console.log('Remaining services:', svc.rows.map(r => r.title));
    const plans = await pool.query('SELECT id, name FROM pricing_plans ORDER BY sort_order');
    console.log('Remaining plans:', plans.rows.map(r => r.name));
    const tests = await pool.query('SELECT id, name FROM testimonials ORDER BY id');
    console.log('Remaining testimonials:', tests.rows.map(r => r.name));

    await pool.end();
}
fix().catch(e => { console.error(e); process.exit(1); });
