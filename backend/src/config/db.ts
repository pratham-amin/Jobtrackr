import { Pool } from 'pg';
import './env.js';


if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not configured.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  statement_timeout: 15000,
});

pool.on('error', (err: Error) => {
  console.error('Unexpected database pool error:', err);
});

// Test connection
// Test connection
pool.query('SELECT NOW()')
  .then((res) => {
    console.log('Connected to Neon successfully!');
    console.log('Database time:', res.rows[0].now);
  })
  .catch((err: Error) => {
    console.error('Database connection failed:', err.message);
  });

export default pool;
