import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { servicioService } from '../services/api';

function Servicios() {
  const { isAdmin } = useAuth();
  const [servicios, setServicios] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '', descripcion: '', precio_base: '', duracion_estimada_minutos: ''
  });

  useEffect(() => {
    cargarServicios();
  }, []);

  const cargarServicios = async () => {
    try {
      const response = await servicioService.listarTodos();
      setServicios(response.data);
    } catch (error) {
      console.error('Error al cargar servicios:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await servicioService.crear({
        ...formData,
        precio_base: parseFloat(formData.precio_base),
        duracion_estimada_minutos: parseInt(formData.duracion_estimada_minutos)
      });
      setFormData({ nombre: '', descripcion: '', precio_base: '', duracion_estimada_minutos: '' });
      setMostrarFormulario(false);
      cargarServicios();
    } catch (error) {
      alert('Error al crear servicio: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este servicio?')) return;
    try {
      await servicioService.eliminar(id);
      cargarServicios();
    } catch (error) {
      alert('Error al eliminar servicio');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ color: '#2c3e50' }}>Catálogo de Servicios</h1>
        {isAdmin && (
          <button
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
            style={{
              padding: '10px 20px',
              background: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {mostrarFormulario ? 'Cancelar' : 'Nuevo Servicio'}
          </button>
        )}
      </div>

      {mostrarFormulario && isAdmin && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '16px' }}>Nuevo Servicio</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Nombre *</label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Precio Base (S/) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.precio_base}
                  onChange={(e) => setFormData({...formData, precio_base: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Duración Estimada (min) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.duracion_estimada_minutos}
                  onChange={(e) => setFormData({...formData, duracion_estimada_minutos: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '60px' }}
                />
              </div>
            </div>
            <button
              type="submit"
              style={{
                marginTop: '16px',
                padding: '10px 24px',
                background: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Guardar Servicio
            </button>
          </form>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#34495e', color: 'white' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Nombre</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Descripción</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>Precio</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>Duración</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>Estado</th>
              {isAdmin && <th style={{ padding: '12px', textAlign: 'center' }}>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {servicios.map(servicio => (
              <tr key={servicio.id} style={{ borderBottom: '1px solid #ecf0f1' }}>
                <td style={{ padding: '12px' }}>{servicio.nombre}</td>
                <td style={{ padding: '12px' }}>{servicio.descripcion || '-'}</td>
                <td style={{ padding: '12px', textAlign: 'right' }}>S/ {parseFloat(servicio.precio_base).toFixed(2)}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{servicio.duracion_estimada_minutos} min</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    background: servicio.activo ? '#d4edda' : '#f8d7da',
                    color: servicio.activo ? '#155724' : '#721c24'
                  }}>
                    {servicio.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                {isAdmin && (
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button
                      onClick={() => handleEliminar(servicio.id)}
                      style={{
                        padding: '4px 12px',
                        background: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Eliminar
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Servicios;
