import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
dotenv.config();

import { pool, query } from '../config/db.js';

async function seedAdmin() {
  const email = (process.env.INITIAL_ADMIN_EMAIL || 'admin@hiking.isc').toLowerCase().trim();
  const password = process.env.INITIAL_ADMIN_PASSWORD || 'ChangeMe123!';
  const name = 'Class Representative & Organizer';

  console.log(`[Seed Admin] Connecting to PostgreSQL to seed admin: ${email}...`);

  try {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const existing = await query('SELECT id, email FROM admins WHERE email = $1', [email]);

    if (existing.rows.length > 0) {
      await query(
        'UPDATE admins SET password = $1, name = $2, updated_at = NOW() WHERE email = $3',
        [hashedPassword, name, email]
      );
      console.log(`[Seed Admin] Password updated successfully for existing admin: ${email}`);
    } else {
      await query(
        'INSERT INTO admins (email, password, name) VALUES ($1, $2, $3)',
        [email, hashedPassword, name]
      );
      console.log(`[Seed Admin] Created initial admin: ${email}`);
    }

    console.log('--------------------------------------------------');
    console.log(`Admin Email:    ${email}`);
    console.log(`Admin Password: ${password}`);
    console.log('Login via:      POST /api/v1/admin/login');
    console.log('--------------------------------------------------');
  } catch (err) {
    console.error('[Seed Admin Error]:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

seedAdmin();
