import pool from '../config/database';
import { Cita } from '../types';

export const CitaModel = {
  async crear(cita: Omit<Cita, 'id' | 'created_at' | 'updated_at' | 'estado'>): Promise<Cita> {
    const query = `
      INSERT INTO citas (cliente_id, mascota_id, servicio_id, fecha, hora_inicio, notas)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      cita.cliente_id,
      cita.mascota_id,
      cita.servicio_id,
      cita.fecha,
      cita.hora_inicio,
      cita.notas || null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async contarCitasEnHorario(fecha: string, horaInicio: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count FROM citas 
      WHERE fecha = $1 AND hora_inicio = $2 AND estado != 'cancelada'
    `;
    const result = await pool.query(query, [fecha, horaInicio]);
    return parseInt(result.rows[0].count);
  },

  async listarPorFecha(fecha: string): Promise<any[]> {
    const query = `
      SELECT c.*, 
        cli.nombre as cliente_nombre, cli.apellidos as cliente_apellidos,
        m.nombre as mascota_nombre, m.especie,
        s.nombre as servicio_nombre
      FROM citas c
      JOIN clientes cli ON c.cliente_id = cli.id
      JOIN mascotas m ON c.mascota_id = m.id
      JOIN servicios s ON c.servicio_id = s.id
      WHERE c.fecha = $1
      ORDER BY c.hora_inicio
    `;
    const result = await pool.query(query, [fecha]);
    return result.rows;
  },

  async listarPorRango(fechaInicio: string, fechaFin: string): Promise<any[]> {
    const query = `
      SELECT c.*, 
        cli.nombre as cliente_nombre, cli.apellidos as cliente_apellidos,
        m.nombre as mascota_nombre, m.especie,
        s.nombre as servicio_nombre
      FROM citas c
      JOIN clientes cli ON c.cliente_id = cli.id
      JOIN mascotas m ON c.mascota_id = m.id
      JOIN servicios s ON c.servicio_id = s.id
      WHERE c.fecha BETWEEN $1 AND $2
      ORDER BY c.fecha, c.hora_inicio
    `;
    const result = await pool.query(query, [fechaInicio, fechaFin]);
    return result.rows;
  },

  async obtenerPorId(id: number): Promise<any | null> {
    const query = `
      SELECT c.*, 
        cli.nombre as cliente_nombre, cli.apellidos as cliente_apellidos,
        m.nombre as mascota_nombre, m.especie,
        s.nombre as servicio_nombre
      FROM citas c
      JOIN clientes cli ON c.cliente_id = cli.id
      JOIN mascotas m ON c.mascota_id = m.id
      JOIN servicios s ON c.servicio_id = s.id
      WHERE c.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  async actualizar(id: number, cita: Partial<Cita>): Promise<Cita | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 0;

    Object.entries(cita).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      const existing = await CitaModel.obtenerPorId(id);
      return existing;
    }

    paramCount++;
    values.push(id);
    const query = `UPDATE citas SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, values);
    return result.rows[0] || null;
  },

  async cambiarEstado(id: number, estado: string): Promise<Cita | null> {
    const query = `UPDATE citas SET estado = $1 WHERE id = $2 RETURNING *`;
    const result = await pool.query(query, [estado, id]);
    return result.rows[0] || null;
  },

  async obtenerCitasDelDia(fecha: string): Promise<any[]> {
    return CitaModel.listarPorFecha(fecha);
  },

  async listarAtendidasSinRecibo(fecha: string): Promise<any[]> {
    const query = `
      SELECT c.*, 
        cli.nombre as cliente_nombre, cli.apellidos as cliente_apellidos,
        m.nombre as mascota_nombre, m.especie,
        s.nombre as servicio_nombre
      FROM citas c
      JOIN clientes cli ON c.cliente_id = cli.id
      JOIN mascotas m ON c.mascota_id = m.id
      JOIN servicios s ON c.servicio_id = s.id
      WHERE c.fecha = $1
        AND c.estado = 'atendida'
        AND c.recibo_id IS NULL
      ORDER BY c.hora_inicio
    `;
    const result = await pool.query(query, [fecha]);
    return result.rows;
  }
};
