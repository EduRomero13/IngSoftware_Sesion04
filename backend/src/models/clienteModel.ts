import pool from '../config/database';
import { Cliente, Mascota } from '../types';

export const ClienteModel = {
  async crear(cliente: Omit<Cliente, 'id' | 'created_at' | 'updated_at'>): Promise<Cliente> {
    const query = `
      INSERT INTO clientes (nombre, apellidos, telefono, email, direccion)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [cliente.nombre, cliente.apellidos, cliente.telefono, cliente.email || null, cliente.direccion || null];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async buscarPorApellidos(apellidos: string): Promise<Cliente[]> {
    const query = `SELECT * FROM clientes WHERE apellidos ILIKE $1 ORDER BY apellidos, nombre`;
    const result = await pool.query(query, [`%${apellidos}%`]);
    return result.rows;
  },

  async obtenerPorId(id: number): Promise<Cliente | null> {
    const query = `SELECT * FROM clientes WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  async listarTodos(): Promise<Cliente[]> {
    const query = `SELECT * FROM clientes ORDER BY apellidos, nombre`;
    const result = await pool.query(query);
    return result.rows;
  },

  async actualizar(id: number, cliente: Partial<Cliente>): Promise<Cliente | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 0;

    Object.entries(cliente).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
      }
    });

    if (fields.length === 0) return this.obtenerPorId(id);

    paramCount++;
    values.push(id);
    const query = `UPDATE clientes SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  },

  async eliminar(id: number): Promise<boolean> {
    const query = `DELETE FROM clientes WHERE id = $1`;
    const result = await pool.query(query, [id]);
    return (result.rowCount || 0) > 0;
  },

  async obtenerConMascotas(id: number): Promise<{ cliente: Cliente; mascotas: Mascota[] } | null> {
    const cliente = await this.obtenerPorId(id);
    if (!cliente) return null;

    const mascotasQuery = `SELECT * FROM mascotas WHERE cliente_id = $1 ORDER BY nombre`;
    const mascotasResult = await pool.query(mascotasQuery, [id]);
    return { cliente, mascotas: mascotasResult.rows };
  }
};
