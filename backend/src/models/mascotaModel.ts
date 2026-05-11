import pool from '../config/database';
import { Mascota } from '../types';

export const MascotaModel = {
  async crear(mascota: Omit<Mascota, 'id' | 'created_at' | 'updated_at'>): Promise<Mascota> {
    const query = `
      INSERT INTO mascotas (cliente_id, nombre, especie, raza, edad_aproximada, notas)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      mascota.cliente_id,
      mascota.nombre,
      mascota.especie,
      mascota.raza || null,
      mascota.edad_aproximada || null,
      mascota.notas || null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async obtenerPorCliente(clienteId: number): Promise<Mascota[]> {
    const query = `SELECT * FROM mascotas WHERE cliente_id = $1 ORDER BY nombre`;
    const result = await pool.query(query, [clienteId]);
    return result.rows;
  },

  async obtenerPorId(id: number): Promise<Mascota | null> {
    const query = `SELECT * FROM mascotas WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  async actualizar(id: number, mascota: Partial<Mascota>): Promise<Mascota | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 0;

    Object.entries(mascota).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return this.obtenerPorId(id);

    paramCount++;
    values.push(id);
    const query = `UPDATE mascotas SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  },

  async eliminar(id: number): Promise<boolean> {
    const query = `DELETE FROM mascotas WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }
};
