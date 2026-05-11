import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UsuarioModel } from '../models/usuarioModel';
import { AuthRequest } from '../middleware/auth';

export const AuthController = {
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        res.status(400).json({ message: 'Email y contraseña son requeridos' });
        return;
      }

      const usuario = await UsuarioModel.obtenerPorEmail(email);
      if (!usuario) {
        res.status(401).json({ message: 'Credenciales inválidas' });
        return;
      }

      const validPassword = await UsuarioModel.verificarPassword(password, usuario.password_hash);
      if (!validPassword) {
        res.status(401).json({ message: 'Credenciales inválidas' });
        return;
      }

      const token = jwt.sign(
        { userId: usuario.id, email: usuario.email, rol: usuario.rol },
        process.env.JWT_SECRET || 'defaultsecret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
      );

      res.json({
        token,
        user: {
          id: usuario.id,
          nombre: usuario.nombre,
          apellidos: usuario.apellidos,
          email: usuario.email,
          rol: usuario.rol
        }
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  },

  async me(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ message: 'No autorizado' });
        return;
      }

      const usuario = await UsuarioModel.obtenerPorId(userId);
      if (!usuario) {
        res.status(404).json({ message: 'Usuario no encontrado' });
        return;
      }

      res.json({ user: usuario });
    } catch (error) {
      console.error('Error en me:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  }
};
