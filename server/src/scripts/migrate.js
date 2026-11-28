import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, query } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigrations() {
  console.log('[Migration] Starting PostgreSQL schema migration...');
  const migrationFile = path.resolve(__dirname, '../../migrations/001_initial_schema.sql');
  const sql = fs.readFileSync(migrationFile, 'utf8');

  try {
    await query(sql);
    console.log('[Migration] 001_initial_schema.sql applied successfully.');

    // Seed default settings row if not present
    const settingsCheck = await query('SELECT id FROM settings LIMIT 1');
    if (settingsCheck.rows.length === 0) {
      await query(
        `INSERT INTO settings (amount_per_student, currency, deadline_date, destination, event_date, accounts)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          1500,
          'ETB',
          '01/04/2019 E.C. (Tahsas 1, 2019) — 10 Dec 2026',
          'Harar',
          '03/04/2019 E.C. (Tahsas 3, 2019) — 12 Dec 2026',
          JSON.stringify([
            {
              id: 'telebirr',
              name: 'Telebirr',
              badge: 'Recommended',
              accountNumber: '0972938910',
              accountHolder: 'Kenenisa (Class Rep)',
            },
            {
              id: 'cbe',
              name: 'Commercial Bank of Ethiopia (CBE)',
              badge: 'Direct Transfer',
              accountNumber: '1000349281928',
              accountHolder: 'Kenenisa T. / ISC Committee',
            },
          ]),
        ]
      );
      console.log('[Migration] Initial settings seeded.');
    }

    // Seed default polls if not present
    const pollCheck = await query('SELECT id FROM polls LIMIT 1');
    if (pollCheck.rows.length === 0) {
      await query(`
        INSERT INTO polls (id, question, question_am) VALUES
        ('poll-food', 'What should we prioritize for dinner & snacks?', 'ለእራት እና ለመክሰስ የቱ ይቅደም?'),
        ('poll-music', 'Campfire Music Vibe', 'የእሳት ዳር ሙዚቃ ምርጫ');

        INSERT INTO poll_options (id, poll_id, label, votes) VALUES
        ('f1', 'poll-food', 'BBQ & Roasted Corn', 14),
        ('f2', 'poll-food', 'Traditional Injera & Tibs', 19),
        ('f3', 'poll-food', 'Sandwiches, Fruit & Hot Tea', 8),
        ('m1', 'poll-music', 'Ethiopian Classics & Acoustic', 18),
        ('m2', 'poll-music', 'Afrobeats & Dance Mix', 12),
        ('m3', 'poll-music', 'Chill Lo-Fi & Sing-along', 9);
      `);
      console.log('[Migration] Initial polls seeded.');
    }

    console.log('[Migration] All migrations completed successfully.');
  } catch (err) {
    console.error('[Migration Error]:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigrations();
