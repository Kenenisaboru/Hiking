import dotenv from 'dotenv';
dotenv.config();

import { pool } from './config/db.js';
import { createApp } from './app.js';

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  // Test connection to PostgreSQL pool
  try {
    const client = await pool.connect();
    console.log('[PostgreSQL] Database pool connected successfully.');
    client.release();
  } catch (err) {
    console.error('[PostgreSQL Connection Error]:', err.message);
    console.error('Verify your DATABASE_URL and DB_SSL environment variables.');
    process.exit(1);
  }

  const app = createApp();

  app.listen(PORT, () => {
    console.log(`[Hiking API Server] Running on http://localhost:${PORT}`);
    console.log(`[Environment] ${process.env.NODE_ENV || 'development'} | Database: PostgreSQL`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Failed]:', err);
  process.exit(1);
});
