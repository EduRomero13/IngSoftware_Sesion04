import pool from '../config/database';
import { Recibo, ReciboDetalle, Pago } from '../types';

export const ReciboModel = {
  async crear(recibo: Omit<Recibo, 'id' | 'created_at'>): Promise<Recibo> {
    const query = `
      INSERT INTO recibos (cita_id, cliente_id, codigo_unico, total, estado)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [
      recibo.cita_id || null,
      recibo.cliente_id,
      recibo.codigo_unico,
      recibo.total,
      recibo.estado || 'pendiente'
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async agregarDetalle(detalle: Omit<ReciboDetalle, 'id'>): Promise<ReciboDetalle> {
    const query = `
      INSERT INTO recibo_detalles (recibo_id, servicio_id, servicio_nombre, precio_unitario, cantidad, subtotal)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      detalle.recibo_id,
      detalle.servicio_id,
      detalle.servicio_nombre,
      detalle.precio_unitario,
      detalle.cantidad,
      detalle.subtotal
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async obtenerPorId(id: number): Promise<any | null> {
    const reciboQuery = `SELECT * FROM recibos WHERE id = $1`;
    const reciboResult = await pool.query(reciboQuery, [id]);
    if (!reciboResult.rows[0]) return null;

    const detallesQuery = `SELECT * FROM recibo_detalles WHERE recibo_id = $1`;
    const detallesResult = await pool.query(detallesQuery, [id]);

    const pagosQuery = `SELECT * FROM pagos WHERE recibo_id = $1`;
    const pagosResult = await pool.query(pagosQuery, [id]);

    return {
      ...reciboResult.rows[0],
      detalles: detallesResult.rows,
      pagos: pagosResult.rows
    };
  },

  async listarPorCliente(clienteId: number): Promise<Recibo[]> {
    const query = `SELECT * FROM recibos WHERE cliente_id = $1 ORDER BY created_at DESC`;
    const result = await pool.query(query, [clienteId]);
    return result.rows;
  },

  async actualizarTotal(id: number, total: number): Promise<Recibo | null> {
    const query = `UPDATE recibos SET total = $1 WHERE id = $2 RETURNING *`;
    const result = await pool.query(query, [total, id]);
    return result.rows[0] || null;
  },

  async marcarPagado(id: number): Promise<Recibo | null> {
    const query = `UPDATE recibos SET estado = 'pagado' WHERE id = $1 RETURNING *`;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }
};

export const PagoModel = {
  async crear(pago: Omit<Pago, 'id' | 'fecha_pago'>): Promise<Pago> {
    const query = `
      INSERT INTO pagos (recibo_id, monto, metodo_pago, referencia)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const values = [
      pago.recibo_id,
      pago.monto,
      pago.metodo_pago,
      pago.referencia || null
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async listarPorRecibo(reciboId: number): Promise<Pago[]> {
    const query = `SELECT * FROM pagos WHERE recibo_id = $1 ORDER BY fecha_pago`;
    const result = await pool.query(query, [reciboId]);
    return result.rows;
  }
};
