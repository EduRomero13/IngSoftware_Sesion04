import pool from '../config/database';
import { Servicio } from '../types';

export const ServicioModel = {
  async crear(servicio: Omit<Servicio, 'id' | 'created_at' | 'updated_at' | 'activo'>): Promise<Servicio> {
    const query = `
      INSERT INTO servicios (nombre, descripcion, precio_base, duracion_estimada_minutos)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [
      servicio.nombre,
      servicio.descripcion || null,
      servicio.precio_base,
      servicio.duracion_estimada_minutos
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async listarActivos(): Promise<Servicio[]> {
    const query = `SELECT * FROM servicios WHERE activo = true ORDER BY nombre`;
    const result = await pool.query(query);
    return result.rows;
  },

  async listarTodos(): Promise<Servicio[]> {
    const query = `SELECT * FROM servicios ORDER BY nombre`;
    const result = await pool.query(query);
    return result.rows;
  },

  async obtenerPorId(id: number): Promise<Servicio | null> {
    const query = `SELECT * FROM servicios WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  async actualizar(id: number, servicio: Partial<Servicio>): Promise<Servicio | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 0;

    Object.entries(servicio).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return this.obtenerPorId(id);

    paramCount++;
    values.push(id);
    const query = `UPDATE servicios SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  },

  async eliminarLogico(id: number): Promise<boolean> {
    const query = `UPDATE servicios SET activo = false WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }
};
