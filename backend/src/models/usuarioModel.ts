import pool from '../config/database';
import { Usuario } from '../types';
import bcrypt from 'bcryptjs';

export const UsuarioModel = {
  async crear(usuario: Omit<Usuario, 'id' | 'created_at' | 'updated_at' | 'activo'>): Promise<Usuario> {
    const passwordHash = await bcrypt.hash(usuario.password_hash, 10);
    const query = `
      INSERT INTO usuarios (nombre, apellidos, email, password_hash, rol)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, nombre, apellidos, email, rol, activo, created_at, updated_at
    `;
    const values = [usuario.nombre, usuario.apellidos, usuario.email, passwordHash, usuario.rol];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  async obtenerPorEmail(email: string): Promise<Usuario | null> {
    const query = `SELECT * FROM usuarios WHERE email = $1 AND activo = true`;
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  },

  async obtenerPorId(id: number): Promise<Partial<Usuario> | null> {
    const query = `
      SELECT id, nombre, apellidos, email, rol, activo, created_at, updated_at 
      FROM usuarios WHERE id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  async listarTodos(): Promise<Partial<Usuario>[]> {
    const query = `
      SELECT id, nombre, apellidos, email, rol, activo, created_at, updated_at 
      FROM usuarios ORDER BY apellidos, nombre
    `;
    const result = await pool.query(query);
    return result.rows;
  },

  async verificarPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
};
