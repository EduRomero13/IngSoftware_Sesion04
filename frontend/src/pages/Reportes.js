import React, { useState } from 'react';
import { reporteService } from '../services/api';

function Reportes() {
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [loading, setLoading] = useState(false);

  const descargarPDF = async (tipo) => {
    if ((tipo === 'citas' || tipo === 'ingresos') && (!fechaInicio || !fechaFin)) {
      alert('Seleccione fechas de inicio y fin');
      return;
    }

    setLoading(true);
    try {
      let response;
      let filename;

      switch (tipo) {
        case 'citas':
          response = await reporteService.citasPorPeriodo(fechaInicio, fechaFin);
          filename = `citas_${fechaInicio}_${fechaFin}.pdf`;
          break;
        case 'ingresos':
          response = await reporteService.ingresosPorPeriodo(fechaInicio, fechaFin);
          filename = `ingresos_${fechaInicio}_${fechaFin}.pdf`;
          break;
        case 'ranking':
          response = await reporteService.rankingClientes();
          filename = 'ranking_clientes.pdf';
          break;
        case 'poblacion':
          response = await reporteService.poblacionMascotas();
          filename = 'poblacion_mascotas.pdf';
          break;
        default:
          return;
      }

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
    } catch (error) {
      alert('Error al generar reporte');
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    background: 'white',
    padding: '24px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginBottom: '20px'
  };

  return (
    <div>
      <h1 style={{ color: '#2c3e50', marginBottom: '24px' }}>Reportes</h1>

      <div style={cardStyle}>
        <h3 style={{ marginBottom: '16px' }}>Reportes Operacionales</h3>
        
        <div style={{ marginBottom: '16px', display: 'flex', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha Inicio</label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha Fin</label>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => descargarPDF('citas')}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Citas por Período
          </button>
          <button
            onClick={() => descargarPDF('ingresos')}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#27ae60',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Ingresos por Período
          </button>
        </div>
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginBottom: '16px' }}>Reportes de Gestión</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => descargarPDF('ranking')}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#9b59b6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Ranking Clientes Frecuentes
          </button>
          <button
            onClick={() => descargarPDF('poblacion')}
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: '#e67e22',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Población de Mascotas
          </button>
        </div>
      </div>
    </div>
  );
}

export default Reportes;
