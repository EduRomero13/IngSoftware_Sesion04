export interface Usuario {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  password_hash: string;
  rol: 'administrador' | 'veterinario' | 'recepcionista';
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Cliente {
  id: number;
  nombre: string;
  apellidos: string;
  telefono: string;
  email?: string;
  direccion?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Mascota {
  id: number;
  cliente_id: number;
  nombre: string;
  especie: string;
  raza?: string;
  edad_aproximada?: number;
  notas?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Servicio {
  id: number;
  nombre: string;
  descripcion?: string;
  precio_base: number;
  duracion_estimada_minutos: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Cita {
  id: number;
  cliente_id: number;
  mascota_id: number;
  servicio_id: number;
  recibo_id?: number | null;
  fecha: string;
  hora_inicio: string;
  estado: 'pendiente' | 'atendida' | 'cancelada';
  notas?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Recibo {
  id: number;
  cita_id?: number;
  cliente_id: number;
  codigo_unico: string;
  total: number;
  estado: 'pendiente' | 'pagado';
  created_at: Date;
}

export interface ReciboDetalle {
  id: number;
  recibo_id: number;
  servicio_id: number;
  servicio_nombre: string;
  precio_unitario: number;
  cantidad: number;
  subtotal: number;
}

export interface Pago {
  id: number;
  recibo_id: number;
  monto: number;
  metodo_pago: 'efectivo' | 'tarjeta' | 'transferencia';
  referencia?: string;
  fecha_pago: Date;
}

export interface JwtPayload {
  userId: number;
  email: string;
  rol: string;
}
