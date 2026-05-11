import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { clienteService } from '../services/api';

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [resultadosBusqueda, setResultadosBusqueda] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '', apellidos: '', telefono: '', email: '', direccion: ''
  });
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    try {
      const response = await clienteService.listar();
      setClientes(response.data);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await clienteService.crear(formData);
      setFormData({ nombre: '', apellidos: '', telefono: '', email: '', direccion: '' });
      setMostrarFormulario(false);
      cargarClientes();
    } catch (error) {
      alert('Error al crear cliente: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const seleccionarCliente = async (cliente) => {
    try {
      const response = await clienteService.obtener(cliente.id);
      setClienteSeleccionado(response.data);
      setBusqueda('');
      setResultadosBusqueda([]);
    } catch (error) {
      console.error('Error al obtener cliente:', error);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ color: '#2c3e50' }}>Gestión de Clientes</h1>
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
          {mostrarFormulario ? 'Cancelar' : 'Nuevo Cliente'}
        </button>
      </div>

      {/* Búsqueda inteligente */}
      <div style={{ marginBottom: '20px', position: 'relative' }}>
        <input
          type="text"
          placeholder="Buscar por apellidos..."
          value={busqueda}
          onChange={handleBusqueda}
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '14px'
          }}
        />
        {resultadosBusqueda.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '4px',
            marginTop: '4px',
            maxHeight: '300px',
            overflow: 'auto',
            zIndex: 1000
          }}>
            {resultadosBusqueda.map(cliente => (
              <div
                key={cliente.id}
                onClick={() => seleccionarCliente(cliente)}
                style={{
                  padding: '12px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #ecf0f1',
                  hover: { background: '#f8f9fa' }
                }}
              >
                <strong>{cliente.apellidos}, {cliente.nombre}</strong>
                <div style={{ fontSize: '12px', color: '#7f8c8d' }}>{cliente.telefono}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Vista de cliente seleccionado */}
      {clienteSeleccionado && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3>{clienteSeleccionado.cliente.apellidos}, {clienteSeleccionado.cliente.nombre}</h3>
              <p>Teléfono: {clienteSeleccionado.cliente.telefono}</p>
              {clienteSeleccionado.cliente.email && <p>Email: {clienteSeleccionado.cliente.email}</p>}
              {clienteSeleccionado.cliente.direccion && <p>Dirección: {clienteSeleccionado.cliente.direccion}</p>}
            </div>
            <button
              onClick={() => setClienteSeleccionado(null)}
              style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#7f8c8d' }}
            >
              ×
            </button>
          </div>
          
          <div style={{ marginTop: '16px' }}>
            <h4 style={{ marginBottom: '8px' }}>Mascotas:</h4>
            {clienteSeleccionado.mascotas.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                {clienteSeleccionado.mascotas.map(mascota => (
                  <div key={mascota.id} style={{ padding: '10px', background: '#f8f9fa', borderRadius: '4px' }}>
                    <strong>{mascota.nombre}</strong>
                    <div style={{ fontSize: '12px', color: '#7f8c8d' }}>
                      {mascota.especie} {mascota.raza && `- ${mascota.raza}`}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#7f8c8d' }}>No tiene mascotas registradas</p>
            )}
          </div>

          <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
            <Link
              to={`/citas/nueva?cliente=${clienteSeleccionado.cliente.id}`}
              style={{
                padding: '8px 16px',
                background: '#27ae60',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              Agendar Cita
            </Link>
          </div>
        </div>
      )}

      {/* Formulario nuevo cliente */}
      {mostrarFormulario && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '16px' }}>Nuevo Cliente</h3>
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
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Apellidos *</label>
                <input
                  type="text"
                  required
                  value={formData.apellidos}
                  onChange={(e) => setFormData({...formData, apellidos: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Teléfono *</label>
                <input
                  type="tel"
                  required
                  value={formData.telefono}
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Dirección</label>
                <input
                  type="text"
                  value={formData.direccion}
                  onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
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
              {loading ? 'Guardando...' : 'Guardar Cliente'}
            </button>
          </form>
        </div>
      )}

      {/* Lista de clientes */}
      <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#34495e', color: 'white' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Apellidos</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Nombre</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Teléfono</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map(cliente => (
              <tr key={cliente.id} style={{ borderBottom: '1px solid #ecf0f1' }}>
                <td style={{ padding: '12px' }}>{cliente.apellidos}</td>
                <td style={{ padding: '12px' }}>{cliente.nombre}</td>
                <td style={{ padding: '12px' }}>{cliente.telefono}</td>
                <td style={{ padding: '12px' }}>{cliente.email || '-'}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>
                  <button
                    onClick={() => seleccionarCliente(cliente)}
                    style={{
                      padding: '4px 12px',
                      background: '#3498db',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Ver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Clientes;
