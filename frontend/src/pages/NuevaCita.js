import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { clienteService, mascotaService, servicioService, citaService } from '../services/api';

function NuevaCita() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clienteIdParam = searchParams.get('cliente');

  const [paso, setPaso] = useState(clienteIdParam ? 2 : 1);
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [mascotas, setMascotas] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [horariosOcupados, setHorariosOcupados] = useState([]);
  
  const [formData, setFormData] = useState({
    cliente_id: clienteIdParam || '',
    mascota_id: '',
    servicio_id: '',
    fecha: '',
    hora_inicio: '',
    notas: ''
  });

  useEffect(() => {
    cargarServicios();
    if (clienteIdParam) {
      cargarCliente(clienteIdParam);
    }
  }, [clienteIdParam]);

  const cargarServicios = async () => {
    try {
      const response = await servicioService.listar();
      setServicios(response.data);
    } catch (error) {
      console.error('Error al cargar servicios:', error);
    }
  };

  const cargarCliente = async (id) => {
    try {
      const response = await clienteService.obtener(id);
      setClienteSeleccionado(response.data.cliente);
      setMascotas(response.data.mascotas);
      setFormData(prev => ({ ...prev, cliente_id: id }));
    } catch (error) {
      console.error('Error al cargar cliente:', error);
    }
  };

  const handleBusqueda = async (e) => {
    const valor = e.target.value;
    setBusqueda(valor);
    
    if (valor.length >= 2) {
      try {
        const response = await clienteService.buscar(valor);
        setResultadosBusqueda(response.data);
      } catch (error) {
        console.error('Error en búsqueda:', error);
      }
    } else {
      setResultadosBusqueda([]);
    }
  };

  const seleccionarCliente = async (cliente) => {
    await cargarCliente(cliente.id);
    setBusqueda('');
    setResultadosBusqueda([]);
    setPaso(2);
  };

  const handleFechaChange = async (e) => {
    const fecha = e.target.value;
    setFormData({...formData, fecha, hora_inicio: ''});
    
    if (fecha) {
      try {
        const response = await citaService.horariosOcupados(fecha);
        setHorariosOcupados(response.data.map(h => h.hora_inicio));
      } catch (error) {
        console.error('Error al cargar horarios:', error);
      }
    }
  };

  const generarHorarios = () => {
    const horarios = [];
    for (let h = 8; h <= 18; h++) {
      horarios.push(`${h.toString().padStart(2, '0')}:00`);
      if (h < 18) {
        horarios.push(`${h.toString().padStart(2, '0')}:30`);
      }
    }
    return horarios;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await citaService.crear(formData);
      alert('Cita agendada correctamente');
      navigate('/citas');
    } catch (error) {
      alert('Error al crear cita: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div>
      <h1 style={{ color: '#2c3e50', marginBottom: '24px' }}>Nueva Cita</h1>

      <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        {/* Indicador de pasos */}
        <div style={{ display: 'flex', marginBottom: '24px', borderBottom: '2px solid #ecf0f1' }}>
          <div style={{ 
            padding: '12px 24px', 
            borderBottom: paso === 1 ? '2px solid #3498db' : 'none',
            color: paso === 1 ? '#3498db' : '#7f8c8d',
            fontWeight: paso === 1 ? 'bold' : 'normal'
          }}>
            1. Buscar Cliente
          </div>
          <div style={{ 
            padding: '12px 24px', 
            borderBottom: paso === 2 ? '2px solid #3498db' : 'none',
            color: paso === 2 ? '#3498db' : '#7f8c8d',
            fontWeight: paso === 2 ? 'bold' : 'normal'
          }}>
            2. Datos de la Cita
          </div>
        </div>

        {paso === 1 && (
          <div>
            <h3 style={{ marginBottom: '16px' }}>Buscar Cliente por Apellidos</h3>
            <input
              type="text"
              placeholder="Escriba los apellidos..."
              value={busqueda}
              onChange={handleBusqueda}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                marginBottom: '16px'
              }}
            />
            
            {resultadosBusqueda.length > 0 && (
              <div style={{ border: '1px solid #ddd', borderRadius: '4px', overflow: 'hidden' }}>
                {resultadosBusqueda.map(cliente => (
                  <div
                    key={cliente.id}
                    onClick={() => seleccionarCliente(cliente)}
                    style={{
                      padding: '12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #ecf0f1',
                      background: '#f8f9fa'
                    }}
                  >
                    <strong>{cliente.apellidos}, {cliente.nombre}</strong>
                    <div style={{ fontSize: '12px', color: '#7f8c8d' }}>{cliente.telefono}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {paso === 2 && clienteSeleccionado && (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '4px' }}>
              <h4>Cliente: {clienteSeleccionado.apellidos}, {clienteSeleccionado.nombre}</h4>
              <p style={{ fontSize: '14px', color: '#7f8c8d' }}>Tel: {clienteSeleccionado.telefono}</p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Mascota *</label>
              <select
                required
                value={formData.mascota_id}
                onChange={(e) => setFormData({...formData, mascota_id: e.target.value})}
                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="">Seleccione una mascota...</option>
                {mascotas.map(mascota => (
                  <option key={mascota.id} value={mascota.id}>
                    {mascota.nombre} ({mascota.especie})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Servicio *</label>
              <select
                required
                value={formData.servicio_id}
                onChange={(e) => setFormData({...formData, servicio_id: e.target.value})}
                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
              >
                <option value="">Seleccione un servicio...</option>
                {servicios.map(servicio => (
                  <option key={servicio.id} value={servicio.id}>
                    {servicio.nombre} - S/ {parseFloat(servicio.precio_base).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Fecha *</label>
              <input
                type="date"
                required
                value={formData.fecha}
                onChange={handleFechaChange}
                min={new Date().toISOString().split('T')[0]}
                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>

            {formData.fecha && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Hora *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' }}>
                  {generarHorarios().map(horario => {
                    const ocupado = horariosOcupados.includes(horario);
                    return (
                      <button
                        key={horario}
                        type="button"
                        disabled={ocupado}
                        onClick={() => setFormData({...formData, hora_inicio: horario})}
                        style={{
                          padding: '10px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          background: ocupado ? '#f8d7da' : formData.hora_inicio === horario ? '#3498db' : 'white',
                          color: ocupado ? '#721c24' : formData.hora_inicio === horario ? 'white' : '#2c3e50',
                          cursor: ocupado ? 'not-allowed' : 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        {horario} {ocupado && '(Lleno)'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Notas</label>
              <textarea
                value={formData.notas}
                onChange={(e) => setFormData({...formData, notas: e.target.value})}
                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '80px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setPaso(1)}
                style={{
                  padding: '12px 24px',
                  background: '#95a5a6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Atrás
              </button>
              <button
                type="submit"
                disabled={!formData.hora_inicio}
                style={{
                  padding: '12px 24px',
                  background: '#27ae60',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: formData.hora_inicio ? 'pointer' : 'not-allowed',
                  opacity: formData.hora_inicio ? 1 : 0.6
                }}
              >
                Confirmar Cita
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default NuevaCita;
