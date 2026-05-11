import { Request, Response } from 'express';
import { ServicioModel } from '../models/servicioModel';
import { body } from 'express-validator';

export const servicioValidation = [
  body('nombre').notEmpty().withMessage('El nombre es requerido'),
  body('precio_base').isFloat({ min: 0 }).withMessage('El precio base debe ser mayor o igual a 0'),
  body('duracion_estimada_minutos').isInt({ min: 1 }).withMessage('La duración estimada debe ser mayor a 0')
];

export const ServicioController = {
  async crear(req: Request, res: Response): Promise<void> {
    try {
      const servicio = await ServicioModel.crear(req.body);
      res.status(201).json(servicio);
    } catch (error) {
      console.error('Error al crear servicio:', error);
      res.status(500).json({ message: 'Error al crear servicio' });
    }
  },

  async listar(req: Request, res: Response): Promise<void> {
    try {
      const servicios = await ServicioModel.listarActivos();
      res.json(servicios);
    } catch (error) {
      console.error('Error al listar servicios:', error);
      res.status(500).json({ message: 'Error al listar servicios' });
    }
  },

  async listarTodos(req: Request, res: Response): Promise<void> {
    try {
      const servicios = await ServicioModel.listarTodos();
      res.json(servicios);
    } catch (error) {
      console.error('Error al listar servicios:', error);
      res.status(500).json({ message: 'Error al listar servicios' });
    }
  },

  async obtenerPorId(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const servicio = await ServicioModel.obtenerPorId(id);
      if (!servicio) {
        res.status(404).json({ message: 'Servicio no encontrado' });
        return;
      }
      res.json(servicio);
    } catch (error) {
      console.error('Error al obtener servicio:', error);
      res.status(500).json({ message: 'Error al obtener servicio' });
    }
  },

  async actualizar(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const servicio = await ServicioModel.actualizar(id, req.body);
      if (!servicio) {
        res.status(404).json({ message: 'Servicio no encontrado' });
        return;
      }
      res.json(servicio);
    } catch (error) {
      console.error('Error al actualizar servicio:', error);
      res.status(500).json({ message: 'Error al actualizar servicio' });
    }
  },

  async eliminar(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const eliminado = await ServicioModel.eliminarLogico(id);
      if (!eliminado) {
        res.status(404).json({ message: 'Servicio no encontrado' });
        return;
      }
      res.json({ message: 'Servicio eliminado correctamente' });
    } catch (error) {
      console.error('Error al eliminar servicio:', error);
      res.status(500).json({ message: 'Error al eliminar servicio' });
    }
  }
};
