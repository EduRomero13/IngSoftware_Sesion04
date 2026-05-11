import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
};

export const clienteService = {
  crear: (data) => api.post('/clientes', data),
  buscar: (apellidos) => api.get(`/clientes/buscar?apellidos=${apellidos}`),
  listar: () => api.get('/clientes'),
  obtener: (id) => api.get(`/clientes/${id}`),
  actualizar: (id, data) => api.put(`/clientes/${id}`, data),
  eliminar: (id) => api.delete(`/clientes/${id}`),
};

export const mascotaService = {
  crear: (data) => api.post('/mascotas', data),
  listarPorCliente: (clienteId) => api.get(`/mascotas/cliente/${clienteId}`),
  obtener: (id) => api.get(`/mascotas/${id}`),
  actualizar: (id, data) => api.put(`/mascotas/${id}`, data),
  eliminar: (id) => api.delete(`/mascotas/${id}`),
};

export const servicioService = {
  crear: (data) => api.post('/servicios', data),
  listar: () => api.get('/servicios/activos'),
  listarTodos: () => api.get('/servicios'),
  obtener: (id) => api.get(`/servicios/${id}`),
  actualizar: (id, data) => api.put(`/servicios/${id}`, data),
  eliminar: (id) => api.delete(`/servicios/${id}`),
};

export const citaService = {
  crear: (data) => api.post('/citas', data),
  listarPorFecha: (fecha) => api.get(`/citas/fecha?fecha=${fecha}`),
  listarPorRango: (inicio, fin) => api.get(`/citas/rango?fechaInicio=${inicio}&fechaFin=${fin}`),
  obtener: (id) => api.get(`/citas/${id}`),
  reprogramar: (id, data) => api.put(`/citas/${id}/reprogramar`, data),
  cambiarEstado: (id, estado) => api.put(`/citas/${id}/estado`, { estado }),
  horariosOcupados: (fecha) => api.get(`/citas/horarios-ocupados?fecha=${fecha}`),
  pendientesFacturacion: (fecha) => api.get(`/citas/pendientes-facturacion?fecha=${fecha}`),
};

export const reciboService = {
  crear: (data) => api.post('/recibos', data),
  obtener: (id) => api.get(`/recibos/${id}`),
  listarPorCliente: (clienteId) => api.get(`/recibos/cliente/${clienteId}`),
  registrarPago: (id, data) => api.post(`/recibos/${id}/pago`, data),
};

export const reporteService = {
  dashboard: () => api.get('/reportes/dashboard'),
  citasPorPeriodo: (inicio, fin, servicioId) => {
    let url = `/reportes/citas?fechaInicio=${inicio}&fechaFin=${fin}`;
    if (servicioId) url += `&servicio_id=${servicioId}`;
    return api.get(url, { responseType: 'blob' });
  },
  ingresosPorPeriodo: (inicio, fin) => api.get(`/reportes/ingresos?fechaInicio=${inicio}&fechaFin=${fin}`, { responseType: 'blob' }),
  rankingClientes: () => api.get('/reportes/ranking-clientes', { responseType: 'blob' }),
  poblacionMascotas: () => api.get('/reportes/poblacion-mascotas', { responseType: 'blob' }),
};

export const pdfService = {
  descargarRecibo: (id) => api.get(`/pdf/recibo/${id}`, { responseType: 'blob' }),
  descargarVoucher: (id) => api.get(`/pdf/voucher/${id}`, { responseType: 'blob' }),
};
