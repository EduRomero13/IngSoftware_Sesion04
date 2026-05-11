import fs from 'fs';
import path from 'path';
import pool from '../config/database';

async function migrate() {
  try {
    const migrationsDir = path.join(__dirname, '..', '..', '..', 'database', 'migrations');
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');
      await pool.query(sql);
      console.log(`Migración ejecutada: ${file}`);
    }

    console.log('Todas las migraciones completadas exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('Error al ejecutar migración:', error);
    process.exit(1);
  }
}

migrate();
