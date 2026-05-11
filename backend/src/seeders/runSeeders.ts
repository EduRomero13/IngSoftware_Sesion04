import fs from 'fs';
import path from 'path';
import pool from '../config/database';

async function seed() {
  try {
    const seederPath = path.join(__dirname, '..', '..', '..', 'database', 'migrations', '002_seed_data.sql');
    
    if (fs.existsSync(seederPath)) {
      const sql = fs.readFileSync(seederPath, 'utf8');
      await pool.query(sql);
      console.log('Seeders ejecutados exitosamente desde archivo SQL');
    } else {
      console.log('Archivo de seeders no encontrado');
    }
    
    console.log('');
    console.log('=== USUARIOS DE PRUEBA ===');
    console.log('admin@veterinaria.com / password');
    console.log('juan.perez@veterinaria.com / password');
    console.log('maria.garcia@veterinaria.com / password');
    console.log('==========================');
    
    process.exit(0);
  } catch (error) {
    console.error('Error al ejecutar seeders:', error);
    process.exit(1);
  }
}

seed();
