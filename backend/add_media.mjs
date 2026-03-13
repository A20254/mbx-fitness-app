// Script to add competition prep video to site_media table
import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const { Pool } = pg;

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '20254',
    database: process.env.DB_NAME || 'mbx_fitness',
});

async function addCompetitionPrepVideo() {
    try {
        // First check if site_media table exists
        const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'site_media'
      );
    `);

        if (!tableCheck.rows[0].exists) {
            console.log('Creating site_media table...');
            await pool.query(`
        CREATE TABLE IF NOT EXISTS site_media (
          id SERIAL PRIMARY KEY,
          section_key VARCHAR(255) UNIQUE NOT NULL,
          title VARCHAR(255),
          video_url TEXT,
          image_url TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
            console.log('site_media table created.');
        }

        // Check if the record already exists
        const existing = await pool.query(
            'SELECT * FROM site_media WHERE section_key = $1',
            ['service_3']
        );

        if (existing.rows.length > 0) {
            console.log('Updating existing record...');
            await pool.query(
                `UPDATE site_media SET title = $1, video_url = $2, updated_at = CURRENT_TIMESTAMP WHERE section_key = $3`,
                ['Competition Prep', '/uploads/videos/competition-prep.mp4', 'service_3']
            );
            console.log('Updated Competition Prep video (service_3)');
        } else {
            console.log('Inserting new record...');
            await pool.query(
                `INSERT INTO site_media (section_key, title, video_url) VALUES ($1, $2, $3)`,
                ['service_3', 'Competition Prep', '/uploads/videos/competition-prep.mp4']
            );
            console.log('Added Competition Prep video (service_3)');
        }

        // Verify the record
        const result = await pool.query('SELECT * FROM site_media WHERE section_key = $1', ['service_3']);
        console.log('Current record in database:', result.rows[0]);

        console.log('\nDone! The Competition Prep service card now has a video.');
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await pool.end();
    }
}

addCompetitionPrepVideo();
