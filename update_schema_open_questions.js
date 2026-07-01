const pool = require('./config/db');

async function updateSchema() {
  try {
    console.log('Aplicando cambios en la base de datos...');

    // 1. Agregar tipo a las preguntas
    await pool.query(`
      ALTER TABLE questions ADD COLUMN IF NOT EXISTS type VARCHAR DEFAULT 'MULTIPLE_CHOICE';
    `);
    console.log('✅ Columna "type" agregada a questions.');

    // 2. Modificar answers
    await pool.query(`
      ALTER TABLE answers ALTER COLUMN option_id DROP NOT NULL;
      ALTER TABLE answers ADD COLUMN IF NOT EXISTS text_response TEXT;
      ALTER TABLE answers ADD COLUMN IF NOT EXISTS file_url TEXT;
      ALTER TABLE answers ADD COLUMN IF NOT EXISTS score_assigned NUMERIC;
    `);
    console.log('✅ Tabla answers adaptada para soportar textos y fotos.');

    // 3. Modificar restricciones de attempt_status
    // Supabase a veces tiene constraints 'attempts_attempt_status_check' si se crearon con ENUM o CHECK.
    // Intentamos eliminarla para que acepte 'NEEDS_GRADING'
    await pool.query(`
      ALTER TABLE attempts DROP CONSTRAINT IF EXISTS attempts_attempt_status_check;
    `);
    console.log('✅ Restricciones de estado de intento relajadas.');

    console.log('¡Base de datos lista!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    process.exit();
  }
}

updateSchema();
