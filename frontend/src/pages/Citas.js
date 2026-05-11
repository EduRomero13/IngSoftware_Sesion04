import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { citaService } from '../services/api';
import { format } from 'date-fns';

function Citas() {
  const [fecha, setFecha] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [citas, setCitas] = useState([]);

  useEffect(() => {
    cargarCitas();
  }, [fecha]);

  const cargarCitas = async () => {
    try {
      const response = await citaService.listarPorFecha(fecha);
      setCitas(response.data);
    } catch (error) {
      console.error('Error al cargar citas:', error);
    }
  };

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      await citaService.cambiarEstado(id, nuevoEstado);
      cargarCitas();
    } catch (error) {
      alert('Error al cambiar estado: ' + (error.response?.data?.message || error.message));
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente': return { bg: '#fff3cd', color: '#856404' };
      case 'atendida': return { bg: '#d4edda', color: '#155724' };
      case 'cancelada': return { bg: '#f8d7da', color: '#721c24' };
      default: return { bg: '#e2e3e5', color: '#383d41' };
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ color: '#2c3e50' }}>Agenda de Citas</h1>
        <Link
          to="/citas/nueva"
          style={{
            padding: '10px 20px',
            background: '#27ae60',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '4px'
          }}
        >
          Nueva Cita
        </Link>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          style={{
            padding: '10px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#34495e', color: 'white' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Hora</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Cliente</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Mascota</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Servicio</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>Estado</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {citas.length > 0 ? citas.map(cita => {
              const estadoStyle = getEstadoColor(cita.estado);
              return (
                <tr key={cita.id} style={{ borderBottom: '1px solid #ecf0f1' }}>
                  <td style={{ padding: '12px' }}>{cita.hora_inicio}</td>
                  <td style={{ padding: '12px' }}>{cita.cliente_apellidos}, {cita.cliente_nombre}</td>
                  <td style={{ padding: '12px' }}>{cita.mascota_nombre} ({cita.especie})</td>
                  <td style={{ padding: '12px' }}>{cita.servicio_nombre}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      background: estadoStyle.bg,
                      color: estadoStyle.color
                    }}>
                      {cita.estado}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    {cita.estado === 'pendiente' && (
                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleCambiarEstado(cita.id, 'atendida')}
                          style={{
                            padding: '4px 8px',
                            background: '#27ae60',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          Atender
                        </button>
                        <button
                          onClick={() => handleCambiarEstado(cita.id, 'cancelada')}
                          style={{
                            padding: '4px 8px',
                            background: '#e74c3c',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          Cancelar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#7f8c8d' }}>
                  No hay citas programadas para esta fecha
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Citas;
