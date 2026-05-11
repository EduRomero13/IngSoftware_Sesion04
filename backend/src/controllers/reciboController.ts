import { Request, Response } from 'express';
import { ReciboModel, PagoModel } from '../models/reciboModel';
import { ServicioModel } from '../models/servicioModel';
import { CitaModel } from '../models/citaModel';

export const ReciboController = {
  async crear(req: Request, res: Response): Promise<void> {
    try {
      const { cita_id, cliente_id, servicios } = req.body;

      // Generar código único
      const codigoUnico = `REC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Crear recibo inicial
      const recibo = await ReciboModel.crear({
        cita_id,
        cliente_id,
        codigo_unico: codigoUnico,
        total: 0,
        estado: 'pendiente'
      });

      let total = 0;

      // Agregar servicios con precios vigentes
      for (const item of servicios) {
        const servicio = await ServicioModel.obtenerPorId(item.servicio_id);
        if (!servicio) continue;

        const precioUnitario = parseFloat(servicio.precio_base.toString());
        const cantidad = item.cantidad || 1;
        const subtotal = precioUnitario * cantidad;
        total += subtotal;

        await ReciboModel.agregarDetalle({
          recibo_id: recibo.id,
          servicio_id: servicio.id,
          servicio_nombre: servicio.nombre,
          precio_unitario: precioUnitario,
          cantidad,
          subtotal
        });
      }

      // Actualizar total
      const reciboActualizado = await ReciboModel.actualizarTotal(recibo.id, total);

      // Vincular recibo a la cita para evitar duplicados
      if (cita_id) {
        await CitaModel.actualizar(cita_id, { recibo_id: recibo.id });
      }

      res.status(201).json(reciboActualizado);
    } catch (error) {
      console.error('Error al crear recibo:', error);
      res.status(500).json({ message: 'Error al crear recibo' });
    }
  },

  async obtenerPorId(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const recibo = await ReciboModel.obtenerPorId(id);
      if (!recibo) {
        res.status(404).json({ message: 'Recibo no encontrado' });
        return;
      }
      res.json(recibo);
    } catch (error) {
      console.error('Error al obtener recibo:', error);
      res.status(500).json({ message: 'Error al obtener recibo' });
    }
  },

  async registrarPago(req: Request, res: Response): Promise<void> {
    try {
      const reciboId = parseInt(req.params.id);
      const { monto, metodo_pago, referencia } = req.body;

      const recibo = await ReciboModel.obtenerPorId(reciboId);
      if (!recibo) {
        res.status(404).json({ message: 'Recibo no encontrado' });
        return;
      }

      // Calcular total pagado
      const totalPagado = recibo.pagos.reduce((sum: number, p: any) => sum + parseFloat(p.monto), 0);
      const nuevoTotal = totalPagado + parseFloat(monto);

      if (nuevoTotal > parseFloat(recibo.total)) {
        res.status(400).json({ message: 'El monto del pago excede el total del recibo' });
        return;
      }

      const pago = await PagoModel.crear({
        recibo_id: reciboId,
        monto,
        metodo_pago,
        referencia
      });

      // Si se pagó todo, marcar como pagado
      if (nuevoTotal >= parseFloat(recibo.total)) {
        await ReciboModel.marcarPagado(reciboId);
      }

      res.status(201).json(pago);
    } catch (error) {
      console.error('Error al registrar pago:', error);
      res.status(500).json({ message: 'Error al registrar pago' });
    }
  },

  async listarPorCliente(req: Request, res: Response): Promise<void> {
    try {
      const clienteId = parseInt(req.params.clienteId);
      const recibos = await ReciboModel.listarPorCliente(clienteId);
      res.json(recibos);
    } catch (error) {
      console.error('Error al listar recibos:', error);
      res.status(500).json({ message: 'Error al listar recibos' });
    }
  }
};
