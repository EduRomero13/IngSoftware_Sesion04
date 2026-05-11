import { Request, Response } from 'express';
import { MascotaModel } from '../models/mascotaModel';
import { body } from 'express-validator';

export const mascotaValidation = [
  body('cliente_id').isInt().withMessage('El cliente_id es requerido'),
  body('nombre').notEmpty().withMessage('El nombre es requerido'),
  body('especie').notEmpty().withMessage('La especie es requerida')
];

export const MascotaController = {
  async crear(req: Request, res: Response): Promise<void> {
    try {
      const mascota = await MascotaModel.crear(req.body);
      res.status(201).json(mascota);
    } catch (error) {
      console.error('Error al crear mascota:', error);
      res.status(500).json({ message: 'Error al crear mascota' });
    }
  },

  async obtenerPorCliente(req: Request, res: Response): Promise<void> {
    try {
      const clienteId = parseInt(req.params.clienteId);
      const mascotas = await MascotaModel.obtenerPorCliente(clienteId);
      res.json(mascotas);
    } catch (error) {
      console.error('Error al obtener mascotas:', error);
      res.status(500).json({ message: 'Error al obtener mascotas' });
    }
  },

  async obtenerPorId(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const mascota = await MascotaModel.obtenerPorId(id);
      if (!mascota) {
        res.status(404).json({ message: 'Mascota no encontrada' });
        return;
      }
      res.json(mascota);
    } catch (error) {
      console.error('Error al obtener mascota:', error);
      res.status(500).json({ message: 'Error al obtener mascota' });
    }
  },

  async actualizar(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const mascota = await MascotaModel.actualizar(id, req.body);
      if (!mascota) {
        res.status(404).json({ message: 'Mascota no encontrada' });
        return;
      }
      res.json(mascota);
    } catch (error) {
      console.error('Error al actualizar mascota:', error);
      res.status(500).json({ message: 'Error al actualizar mascota' });
    }
  },

  async eliminar(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const eliminado = await MascotaModel.eliminar(id);
      if (!eliminado) {
        res.status(404).json({ message: 'Mascota no encontrada' });
        return;
      }
      res.json({ message: 'Mascota eliminada correctamente' });
    } catch (error) {
      console.error('Error al eliminar mascota:', error);
      res.status(500).json({ message: 'Error al eliminar mascota' });
    }
  }
};
