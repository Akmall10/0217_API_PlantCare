const { Pool } = require('pg');
require('dotenv').config();

const dbSslEnv = (process.env.DATABASE_SSL || '').trim().toLowerCase();
const useSsl =
    dbSslEnv !== ''
        ? dbSslEnv === 'true'
        : process.env.NODE_ENV === 'production';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: useSsl ? { rejectUnauthorized: false } : false
});

pool.on('connect', () => {
    console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client', err);
    process.exit(-1);
});

module.exports = {
    query: (text, params) => pool.query(text, params),
    pool
};
