import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { clienteService, mascotaService } from '../services/api';

function Mascotas() {
  const [searchParams] = useSearchParams();
  const clienteIdParam = searchParams.get('cliente');
  
  const [clientes, setClientes] = useState([]);
  const [mascotas, setMascotas] = useState([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(clienteIdParam || '');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formData, setFormData] = useState({
    cliente_id: '', nombre: '', especie: '', raza: '', edad_aproximada: '', notas: ''
  });

  useEffect(() => {
    cargarClientes();
    if (clienteIdParam) {
      cargarMascotas(clienteIdParam);
    }
  }, [clienteIdParam]);

  const cargarClientes = async () => {
    try {
      const response = await clienteService.listar();
      setClientes(response.data);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
    }
  };

  const cargarMascotas = async (clienteId) => {
    try {
      const response = await mascotaService.listarPorCliente(clienteId);
      setMascotas(response.data);
    } catch (error) {
      console.error('Error al cargar mascotas:', error);
    }
  };

  const handleClienteChange = (e) => {
    const id = e.target.value;
    setClienteSeleccionado(id);
    setFormData({...formData, cliente_id: id});
    if (id) {
      cargarMascotas(id);
    } else {
      setMascotas([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await mascotaService.crear(formData);
      setFormData({ cliente_id: clienteSeleccionado, nombre: '', especie: '', raza: '', edad_aproximada: '', notas: '' });
      setMostrarFormulario(false);
      cargarMascotas(clienteSeleccionado);
    } catch (error) {
      alert('Error al crear mascota: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div>
      <h1 style={{ color: '#2c3e50', marginBottom: '24px' }}>Gestión de Mascotas</h1>

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Seleccionar Cliente</label>
        <select
          value={clienteSeleccionado}
          onChange={handleClienteChange}
          style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
        >
          <option value="">Seleccione un cliente...</option>
          {clientes.map(cliente => (
            <option key={cliente.id} value={cliente.id}>
              {cliente.apellidos}, {cliente.nombre}
            </option>
          ))}
        </select>
      </div>

      {clienteSeleccionado && (
        <button
          onClick={() => {
            setFormData({ ...formData, cliente_id: clienteSeleccionado });
            setMostrarFormulario(!mostrarFormulario);
          }}
          style={{
            marginBottom: '20px',
            padding: '10px 20px',
            background: '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {mostrarFormulario ? 'Cancelar' : 'Nueva Mascota'}
        </button>
      )}

      {mostrarFormulario && (
        <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '16px' }}>Nueva Mascota</h3>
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
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Especie *</label>
                <select
                  required
                  value={formData.especie}
                  onChange={(e) => setFormData({...formData, especie: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                >
                  <option value="">Seleccione...</option>
                  <option value="Perro">Perro</option>
                  <option value="Gato">Gato</option>
                  <option value="Conejo">Conejo</option>
                  <option value="Ave">Ave</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Raza</label>
                <input
                  type="text"
                  value={formData.raza}
                  onChange={(e) => setFormData({...formData, raza: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Edad Aproximada (años)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.edad_aproximada}
                  onChange={(e) => setFormData({...formData, edad_aproximada: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Notas</label>
                <textarea
                  value={formData.notas}
                  onChange={(e) => setFormData({...formData, notas: e.target.value})}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '80px' }}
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
              Guardar Mascota
            </button>
          </form>
        </div>
      )}

      {mascotas.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {mascotas.map(mascota => (
            <div key={mascota.id} style={{ background: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3 style={{ marginBottom: '8px', color: '#2c3e50' }}>{mascota.nombre}</h3>
              <p style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>
                <strong>Especie:</strong> {mascota.especie}
              </p>
              {mascota.raza && (
                <p style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>
                  <strong>Raza:</strong> {mascota.raza}
                </p>
              )}
              {mascota.edad_aproximada && (
                <p style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '4px' }}>
                  <strong>Edad:</strong> {mascota.edad_aproximada} años
                </p>
              )}
              {mascota.notas && (
                <p style={{ fontSize: '14px', color: '#7f8c8d', marginTop: '8px' }}>
                  <strong>Notas:</strong> {mascota.notas}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        clienteSeleccionado && <p style={{ color: '#7f8c8d', textAlign: 'center', padding: '40px' }}>No hay mascotas registradas</p>
      )}
    </div>
  );
}

export default Mascotas;
