const { Pool } = require('pg');

const rejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(process.env.DATABASE_URL?.includes('localhost')
    ? {}
    : { ssl: { rejectUnauthorized } }),
});

pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Error de conexión a Supabase:', err.message);
  } else {
    console.log('✅ Conexión exitosa a Supabase. ¡Motor listo!');
    release();
  }
});

module.exports = pool;
