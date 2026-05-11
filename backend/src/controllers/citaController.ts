import { Request, Response } from 'express';
import { CitaModel } from '../models/citaModel';
import { body } from 'express-validator';
import { addHours, parseISO, isBefore } from 'date-fns';

export const citaValidation = [
  body('cliente_id').isInt().withMessage('El cliente es requerido'),
  body('mascota_id').isInt().withMessage('La mascota es requerida'),
  body('servicio_id').isInt().withMessage('El servicio es requerido'),
  body('fecha').notEmpty().withMessage('La fecha es requerida'),
  body('hora_inicio').notEmpty().withMessage('La hora de inicio es requerida')
];

export const CitaController = {
  async crear(req: Request, res: Response): Promise<void> {
    try {
      const { fecha, hora_inicio, cliente_id, mascota_id, servicio_id, notas } = req.body;

      // Validar límite de 2 citas por franja horaria
      const citasEnHorario = await CitaModel.contarCitasEnHorario(fecha, hora_inicio);
      if (citasEnHorario >= 2) {
        res.status(400).json({ 
          message: 'No se pueden agendar más citas en este horario. Máximo 2 citas simultáneas permitidas.' 
        });
        return;
      }

      const cita = await CitaModel.crear({
        cliente_id,
        mascota_id,
        servicio_id,
        fecha,
        hora_inicio,
        notas
      });

      res.status(201).json(cita);
    } catch (error) {
      console.error('Error al crear cita:', error);
      res.status(500).json({ message: 'Error al crear cita' });
    }
  },

  async listarPorFecha(req: Request, res: Response): Promise<void> {
    try {
      const { fecha } = req.query;
      if (!fecha || typeof fecha !== 'string') {
        res.status(400).json({ message: 'La fecha es requerida' });
        return;
      }
      const citas = await CitaModel.listarPorFecha(fecha);
      res.json(citas);
    } catch (error) {
      console.error('Error al listar citas:', error);
      res.status(500).json({ message: 'Error al listar citas' });
    }
  },

  async listarPorRango(req: Request, res: Response): Promise<void> {
    try {
      const { fechaInicio, fechaFin } = req.query;
      if (!fechaInicio || !fechaFin || typeof fechaInicio !== 'string' || typeof fechaFin !== 'string') {
        res.status(400).json({ message: 'Las fechas de inicio y fin son requeridas' });
        return;
      }
      const citas = await CitaModel.listarPorRango(fechaInicio, fechaFin);
      res.json(citas);
    } catch (error) {
      console.error('Error al listar citas:', error);
      res.status(500).json({ message: 'Error al listar citas' });
    }
  },

  async obtenerPorId(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const cita = await CitaModel.obtenerPorId(id);
      if (!cita) {
        res.status(404).json({ message: 'Cita no encontrada' });
        return;
      }
      res.json(cita);
    } catch (error) {
      console.error('Error al obtener cita:', error);
      res.status(500).json({ message: 'Error al obtener cita' });
    }
  },

  async reprogramar(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const { fecha, hora_inicio } = req.body;

      const citaActual = await CitaModel.obtenerPorId(id);
      if (!citaActual) {
        res.status(404).json({ message: 'Cita no encontrada' });
        return;
      }

      // Validar que falten al menos 2 horas para la cita original
      const fechaHoraCita = parseISO(`${citaActual.fecha}T${citaActual.hora_inicio}`);
      const ahora = new Date();
      const dosHorasAntes = addHours(ahora, 2);

      if (isBefore(fechaHoraCita, dosHorasAntes)) {
        res.status(400).json({ 
          message: 'No se puede reprogramar la cita. Debe hacerse con al menos 2 horas de anticipación.' 
        });
        return;
      }

      // Validar nuevo horario
      const citasEnHorario = await CitaModel.contarCitasEnHorario(fecha, hora_inicio);
      if (citasEnHorario >= 2) {
        res.status(400).json({ 
          message: 'No se puede reprogramar a este horario. Máximo 2 citas simultáneas permitidas.' 
        });
        return;
      }

      const citaActualizada = await CitaModel.actualizar(id, { fecha, hora_inicio });
      res.json(citaActualizada);
    } catch (error) {
      console.error('Error al reprogramar cita:', error);
      res.status(500).json({ message: 'Error al reprogramar cita' });
    }
  },

  async cambiarEstado(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const { estado } = req.body;

      if (!['pendiente', 'atendida', 'cancelada'].includes(estado)) {
        res.status(400).json({ message: 'Estado no válido' });
        return;
      }

      const cita = await CitaModel.cambiarEstado(id, estado);
      if (!cita) {
        res.status(404).json({ message: 'Cita no encontrada' });
        return;
      }
      res.json(cita);
    } catch (error) {
      console.error('Error al cambiar estado de cita:', error);
      res.status(500).json({ message: 'Error al cambiar estado de cita' });
    }
  },

  async obtenerHorariosOcupados(req: Request, res: Response): Promise<void> {
    try {
      const { fecha } = req.query;
      if (!fecha || typeof fecha !== 'string') {
        res.status(400).json({ message: 'La fecha es requerida' });
        return;
      }

      const query = `
        SELECT hora_inicio, COUNT(*) as count 
        FROM citas 
        WHERE fecha = $1 AND estado != 'cancelada'
        GROUP BY hora_inicio
        HAVING COUNT(*) >= 2
      `;
      const pool = (await import('../config/database')).default;
      const result = await pool.query(query, [fecha]);
      res.json(result.rows);
    } catch (error) {
      console.error('Error al obtener horarios ocupados:', error);
      res.status(500).json({ message: 'Error al obtener horarios ocupados' });
    }
  },

  async pendientesFacturacion(req: Request, res: Response): Promise<void> {
    try {
      const { fecha } = req.query;
      if (!fecha || typeof fecha !== 'string') {
        res.status(400).json({ message: 'La fecha es requerida' });
        return;
      }
      const citas = await CitaModel.listarAtendidasSinRecibo(fecha);
      res.json(citas);
    } catch (error) {
      console.error('Error al obtener citas pendientes de facturación:', error);
      res.status(500).json({ message: 'Error al obtener citas pendientes de facturación' });
    }
  }
};
