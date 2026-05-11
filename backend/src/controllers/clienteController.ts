import { Request, Response } from 'express';
import { ClienteModel } from '../models/clienteModel';
import { body } from 'express-validator';

export const clienteValidation = [
  body('nombre').notEmpty().withMessage('El nombre es requerido'),
  body('apellidos').notEmpty().withMessage('Los apellidos son requeridos'),
  body('telefono').notEmpty().withMessage('El teléfono es requerido')
];

export const ClienteController = {
  async crear(req: Request, res: Response): Promise<void> {
    try {
      const cliente = await ClienteModel.crear(req.body);
      res.status(201).json(cliente);
    } catch (error) {
      console.error('Error al crear cliente:', error);
      res.status(500).json({ message: 'Error al crear cliente' });
    }
  },

  async buscar(req: Request, res: Response): Promise<void> {
    try {
      const { apellidos } = req.query;
      if (!apellidos || typeof apellidos !== 'string') {
        res.status(400).json({ message: 'El parámetro apellidos es requerido' });
        return;
      }
      const clientes = await ClienteModel.buscarPorApellidos(apellidos);
      res.json(clientes);
    } catch (error) {
      console.error('Error al buscar clientes:', error);
      res.status(500).json({ message: 'Error al buscar clientes' });
    }
  },

  async obtenerPorId(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const cliente = await ClienteModel.obtenerConMascotas(id);
      if (!cliente) {
        res.status(404).json({ message: 'Cliente no encontrado' });
        return;
      }
      res.json(cliente);
    } catch (error) {
      console.error('Error al obtener cliente:', error);
      res.status(500).json({ message: 'Error al obtener cliente' });
    }
  },

  async listar(req: Request, res: Response): Promise<void> {
    try {
      const clientes = await ClienteModel.listarTodos();
      res.json(clientes);
    } catch (error) {
      console.error('Error al listar clientes:', error);
      res.status(500).json({ message: 'Error al listar clientes' });
    }
  },

  async actualizar(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const cliente = await ClienteModel.actualizar(id, req.body);
      if (!cliente) {
        res.status(404).json({ message: 'Cliente no encontrado' });
        return;
      }
      res.json(cliente);
    } catch (error) {
      console.error('Error al actualizar cliente:', error);
      res.status(500).json({ message: 'Error al actualizar cliente' });
    }
  },

  async eliminar(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const eliminado = await ClienteModel.eliminar(id);
      if (!eliminado) {
        res.status(404).json({ message: 'Cliente no encontrado' });
        return;
      }
      res.json({ message: 'Cliente eliminado correctamente' });
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      res.status(500).json({ message: 'Error al eliminar cliente' });
    }
  }
};
