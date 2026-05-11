import React, { useState, useEffect } from 'react';
import { reporteService } from '../services/api';
import { format } from 'date-fns';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await reporteService.dashboard();
      setData(response.data);
    } catch (error) {
      console.error('Error al cargar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Cargando...</div>;

  const cardStyle = {
    background: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  return (
    <div>
      <h1 style={{ marginBottom: '24px', color: '#2c3e50' }}>Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={cardStyle}>
          <h3 style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '8px' }}>CITAS HOY</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db' }}>{data?.citasHoy || 0}</p>
        </div>
        
        <div style={cardStyle}>
          <h3 style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '8px' }}>INGRESOS HOY</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#27ae60' }}>
            S/ {data?.ingresosHoy?.toFixed(2) || '0.00'}
          </p>
        </div>
        
        <div style={cardStyle}>
          <h3 style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '8px' }}>INGRESOS SEMANA</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#9b59b6' }}>
            S/ {data?.ingresosSemana?.toFixed(2) || '0.00'}
          </p>
        </div>
        
        <div style={cardStyle}>
          <h3 style={{ color: '#7f8c8d', fontSize: '14px', marginBottom: '8px' }}>MASCOTAS ATENDIDAS HOY</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#e67e22' }}>{data?.mascotasAtendidasHoy || 0}</p>
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginBottom: '16px', color: '#2c3e50' }}>Servicios Más Demandados</h3>
        {data?.serviciosMasDemandados?.length > 0 ? (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {data.serviciosMasDemandados.map((servicio, index) => (
              <li key={index} style={{ 
                padding: '10px 0', 
                borderBottom: '1px solid #ecf0f1',
                display: 'flex',
                justifyContent: 'space-between'
              }}>
                <span>{servicio.nombre}</span>
                <span style={{ color: '#3498db', fontWeight: 'bold' }}>{servicio.count} citas</span>
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ color: '#7f8c8d' }}>No hay datos disponibles</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
