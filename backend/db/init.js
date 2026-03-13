import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;

async function initDatabase() {
  // First, connect to the default 'postgres' database to create our database
  const adminClient = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '20254',
    database: 'postgres',
  });

  try {
    await adminClient.connect();
    console.log('🔗 Connected to PostgreSQL admin...');

    // Check if database exists
    const dbCheck = await adminClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [process.env.DB_NAME || 'mbx_fitness']
    );

    if (dbCheck.rows.length === 0) {
      await adminClient.query(
        `CREATE DATABASE ${process.env.DB_NAME || 'mbx_fitness'}`
      );
      console.log('✅ Database "mbx_fitness" created successfully!');
    } else {
      console.log('ℹ️  Database "mbx_fitness" already exists.');
    }
  } catch (err) {
    console.error('❌ Error creating database:', err.message);
  } finally {
    await adminClient.end();
  }

  // Now connect to the new database and create tables
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '20254',
    database: process.env.DB_NAME || 'mbx_fitness',
  });

  try {
    await client.connect();
    console.log('🔗 Connected to mbx_fitness database...');

    // Create tables
    await client.query(`
      -- Services table
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        icon_name VARCHAR(50) NOT NULL,
        title VARCHAR(100) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        is_active BOOLEAN DEFAULT true,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Pricing Plans table
      CREATE TABLE IF NOT EXISTS pricing_plans (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        price DECIMAL(10, 2) NOT NULL,
        period VARCHAR(20) NOT NULL DEFAULT 'month',
        description TEXT,
        is_popular BOOLEAN DEFAULT false,
        button_text VARCHAR(50) DEFAULT 'Get Started',
        is_active BOOLEAN DEFAULT true,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Plan Features table
      CREATE TABLE IF NOT EXISTS plan_features (
        id SERIAL PRIMARY KEY,
        plan_id INT REFERENCES pricing_plans(id) ON DELETE CASCADE,
        feature TEXT NOT NULL,
        sort_order INT DEFAULT 0
      );

      -- Testimonials table
      CREATE TABLE IF NOT EXISTS testimonials (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        role VARCHAR(100),
        image_url TEXT,
        quote TEXT NOT NULL,
        stars INT DEFAULT 5 CHECK (stars >= 1 AND stars <= 5),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Contact Messages table
      CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Memberships / Join Requests table
      CREATE TABLE IF NOT EXISTS memberships (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20),
        plan_id INT REFERENCES pricing_plans(id),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'cancelled', 'expired')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Tour Bookings table
      CREATE TABLE IF NOT EXISTS tour_bookings (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        preferred_date DATE,
        preferred_time VARCHAR(20),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Facilities table
      CREATE TABLE IF NOT EXISTS facilities (
        id SERIAL PRIMARY KEY,
        image_url TEXT NOT NULL,
        title VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        is_active BOOLEAN DEFAULT true,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Facility Features table
      CREATE TABLE IF NOT EXISTS facility_features (
        id SERIAL PRIMARY KEY,
        feature VARCHAR(100) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        sort_order INT DEFAULT 0
      );

      -- Site Media table
      CREATE TABLE IF NOT EXISTS site_media (
        id SERIAL PRIMARY KEY,
        section_key VARCHAR(100) UNIQUE NOT NULL,
        title VARCHAR(100),
        video_url TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✅ All tables created successfully!');

    // Seed initial data
    console.log('🌱 Seeding initial data...');

    // Seed Services
    await client.query(`
      INSERT INTO services (icon_name, title, description, sort_order)
      VALUES
        ('Dumbbell', 'Bodybuilding', 'Expert coaching for muscle development, competition prep, and physique transformation.', 1),
        ('Users', 'Personal Training', 'One-on-one customized training programs designed to meet your specific goals.', 2),
        ('HeartPulse', 'Group Classes', 'High-energy group sessions including HIIT, strength, and functional fitness.', 3),
        ('Utensils', 'Nutrition Coaching', 'Personalized nutrition plans to optimize performance and body composition.', 4),
        ('Trophy', 'Competition Prep', 'Specialized coaching for bodybuilding, physique, and fitness competitions.', 5),
        ('Flame', 'Transformation Programs', '12-week intensive programs for dramatic body composition changes.', 6)
      ON CONFLICT (title) DO NOTHING;
    `);

    // Seed Pricing Plans
    await client.query(`
      INSERT INTO pricing_plans (name, price, period, description, is_popular, button_text, sort_order)
      VALUES
        ('Fitness', 49.00, 'month', 'Perfect for beginners and general fitness enthusiasts', false, 'Get Started', 1),
        ('Performance', 99.00, 'month', 'Ideal for serious fitness enthusiasts and athletes', true, 'Join Now', 2),
        ('Elite', 199.00, 'month', 'The ultimate package for maximum results', false, 'Go Elite', 3)
      ON CONFLICT (name) DO NOTHING;
    `);

    // Seed Plan Features
    const plansResult = await client.query('SELECT id, name FROM pricing_plans ORDER BY sort_order');
    const plans = plansResult.rows;

    const fitnessFeatures = [
      'Full gym access',
      '2 group classes per week',
      'Basic fitness assessment',
      'Standard locker access',
      'Online workout tracking'
    ];

    const performanceFeatures = [
      'Full 24/7 gym access',
      'Unlimited group classes',
      '1 personal training session/month',
      'Advanced fitness assessment',
      'Nutrition consultation',
      'Premium locker access',
      'Recovery zone access'
    ];

    const eliteFeatures = [
      'Full 24/7 gym access',
      'Unlimited group classes',
      '4 personal training sessions/month',
      'Comprehensive fitness assessment',
      'Custom nutrition plan',
      'VIP locker service',
      'Recovery zone unlimited access',
      'Competition prep coaching',
      'Priority class booking'
    ];

    const featureMap = { 'Fitness': fitnessFeatures, 'Performance': performanceFeatures, 'Elite': eliteFeatures };

    for (const plan of plans) {
      const features = featureMap[plan.name] || [];
      for (let i = 0; i < features.length; i++) {
        await client.query(
          `INSERT INTO plan_features (plan_id, feature, sort_order) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
          [plan.id, features[i], i + 1]
        );
      }
    }

    // Seed Testimonials
    await client.query(`
      INSERT INTO testimonials (name, role, image_url, quote, stars)
      VALUES
        ('Kie Turbs', 'Bodybuilding Competitor', '/kie_turbs_profile.jpeg', 'Training at MBX Fitness completely transformed my physique. The coaches here know exactly how to prepare athletes for competition. I''ve won two pro cards since joining!', 5),
        ('Sarah Williams', 'Fitness Enthusiast', 'https://images.unsplash.com/photo-1499952127939-9bbf5af6c51c?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80', 'After trying multiple gyms, MBX Fitness is on another level. The personal training program helped me lose 45 pounds in 6 months. The atmosphere is motivating and the results speak for themselves.', 5),
        ('Amber Isaac', 'Performance Athlete', '/amber_isaac.jpeg', 'The specialized training zones and performance coaching at MBX Fitness have taken my athletic abilities to new heights. My strength, speed, and endurance have all improved dramatically.', 5)
      ON CONFLICT DO NOTHING;
    `);

    // Seed Facilities
    await client.query(`
      INSERT INTO facilities (image_url, title, description, sort_order)
      VALUES
        ('https://images.unsplash.com/photo-1540497077202-7c8a3999166f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80', 'State-of-the-Art Equipment', 'Premium strength and cardio machines from top brands, designed for optimal performance and results.', 1),
        ('https://images.unsplash.com/photo-1571902943202-507ec2618e8f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80', 'Specialized Training Zones', 'Dedicated areas for strength, functional, cardio, and recovery training to maximize your workout efficiency.', 2),
        ('https://images.unsplash.com/photo-1574680096145-d05b474e2155?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80', 'Premium Amenities', 'Luxury locker rooms, recovery spa, nutrition bar, and member lounge for the complete fitness experience.', 3)
      ON CONFLICT DO NOTHING;
    `);

    // Seed Facility Features
    await client.query(`
      INSERT INTO facility_features (feature, sort_order)
      VALUES
        ('24/7 Secure Access', 1),
        ('Free Fitness Assessment', 2),
        ('Performance Tracking', 3),
        ('Towel Service', 4),
        ('Nutrition Planning', 5),
        ('Recovery Zone', 6)
      ON CONFLICT DO NOTHING;
    `);

    // Seed Site Media
    await client.query(`
      INSERT INTO site_media (section_key, title, video_url)
      VALUES
        ('hero_cinematic', 'Cinematic Tour', 'https://www.youtube.com/embed/Aqf4vILymDc'),
        ('service_1', 'Personal Training', 'https://www.youtube.com/embed/v81osfu1K0o'),
        ('service_2', 'Bodybuilding', 'https://www.youtube.com/embed/2pLT-olgUJs'),
        ('service_3', 'Competition Prep', 'https://www.youtube.com/embed/vH0nP4NzS9M'),
        ('service_4', 'Nutrition Plans', 'https://www.youtube.com/embed/M4K0s792wAU'),
        ('service_5', '24/7 Access', 'https://www.youtube.com/embed/Aqf4vILymDc'),
        ('service_6', 'Recovery Zone', 'https://www.youtube.com/embed/S_uoujYQ07s')
      ON CONFLICT DO NOTHING;
    `);

    console.log('✅ Seed data inserted successfully!');
    console.log('');
    console.log('🎉 Database initialization complete!');
    console.log('   Run "npm run dev" to start the server.');

  } catch (err) {
    console.error('❌ Error initializing database:', err.message);
  } finally {
    await client.end();
  }
}

initDatabase();
