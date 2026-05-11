import React, { useState, useEffect } from 'react';
import { citaService, reciboService, servicioService, pdfService } from '../services/api';
import { format } from 'date-fns';

function Recibos() {
  const [citasAtendidas, setCitasAtendidas] = useState([]);
  const [citaSeleccionada, setCitaSeleccionada] = useState(null);
  const [servicios, setServicios] = useState([]);
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState([]);
  const [reciboGenerado, setReciboGenerado] = useState(null);
  const [pagoData, setPagoData] = useState({ monto: '', metodo_pago: 'efectivo', referencia: '' });

  useEffect(() => {
    cargarCitasAtendidas();
    cargarServicios();
  }, []);

  const cargarCitasAtendidas = async () => {
    try {
      const hoy = format(new Date(), 'yyyy-MM-dd');
      const response = await citaService.pendientesFacturacion(hoy);
      setCitasAtendidas(response.data);
    } catch (error) {
      console.error('Error al cargar citas:', error);
    }
  };

  const cargarServicios = async () => {
    try {
      const response = await servicioService.listar();
      setServicios(response.data);
    } catch (error) {
      console.error('Error al cargar servicios:', error);
    }
  };

  const handleSeleccionarCita = (cita) => {
    setCitaSeleccionada(cita);
    setServiciosSeleccionados([]);
    setReciboGenerado(null);
  };

  const agregarServicio = (servicioId) => {
    const servicio = servicios.find(s => s.id === parseInt(servicioId));
    if (!servicio) return;
    
    setServiciosSeleccionados([...serviciosSeleccionados, {
      servicio_id: servicio.id,
      cantidad: 1
    }]);
  };

  const eliminarServicio = (index) => {
    setServiciosSeleccionados(serviciosSeleccionados.filter((_, i) => i !== index));
  };

  const calcularTotal = () => {
    return serviciosSeleccionados.reduce((total, item) => {
      const servicio = servicios.find(s => s.id === item.servicio_id);
      return total + (parseFloat(servicio?.precio_base || 0) * item.cantidad);
    }, 0);
  };

  const generarRecibo = async () => {
    if (serviciosSeleccionados.length === 0) {
      alert('Debe seleccionar al menos un servicio');
      return;
    }

    try {
      const response = await reciboService.crear({
        cita_id: citaSeleccionada.id,
        cliente_id: citaSeleccionada.cliente_id,
        servicios: serviciosSeleccionados
      });
      setReciboGenerado(response.data);
      cargarCitasAtendidas();
    } catch (error) {
      alert('Error al generar recibo: ' + (error.response?.data?.message || error.message));
    }
  };

  const registrarPago = async () => {
    if (!reciboGenerado) return;
    
    try {
      await reciboService.registrarPago(reciboGenerado.id, {
        ...pagoData,
        monto: parseFloat(pagoData.monto)
      });
      alert('Pago registrado correctamente');
      setReciboGenerado(null);
      setCitaSeleccionada(null);
    } catch (error) {
      alert('Error al registrar pago: ' + (error.response?.data?.message || error.message));
    }
  };

  const descargarPDF = async (tipo) => {
    if (!reciboGenerado) return;
    
    try {
      const service = tipo === 'recibo' ? pdfService.descargarRecibo : pdfService.descargarVoucher;
      const response = await service(reciboGenerado.id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${tipo}_${reciboGenerado.codigo_unico}.pdf`;
      a.click();
    } catch (error) {
      alert('Error al descargar PDF');
    }
  };

  return (
    <div>
      <h1 style={{ color: '#2c3e50', marginBottom: '24px' }}>Recibos y Pagos</h1>

      {!citaSeleccionada ? (
        <div>
          <h3 style={{ marginBottom: '16px' }}>Citas Atendidas Pendientes de Facturación</h3>
          {citasAtendidas.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {citasAtendidas.map(cita => (
                <div key={cita.id} style={{ background: 'white', padding: '16px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <h4>{cita.cliente_apellidos}, {cita.cliente_nombre}</h4>
                  <p style={{ fontSize: '14px', color: '#7f8c8d' }}>
                    {cita.mascota_nombre} - {cita.servicio_nombre}
                  </p>
                  <p style={{ fontSize: '14px', color: '#7f8c8d' }}>
                    {cita.fecha} {cita.hora_inicio}
                  </p>
                  <button
                    onClick={() => handleSeleccionarCita(cita)}
                    style={{
                      marginTop: '10px',
                      padding: '8px 16px',
                      background: '#3498db',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Generar Recibo
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#7f8c8d', textAlign: 'center', padding: '40px' }}>
              No hay citas atendidas pendientes de facturación
            </p>
          )}
        </div>
      ) : (
        <div>
          {!reciboGenerado ? (
            <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3 style={{ marginBottom: '16px' }}>Generar Recibo</h3>
              <div style={{ marginBottom: '16px', padding: '12px', background: '#f8f9fa', borderRadius: '4px' }}>
                <strong>Cliente:</strong> {citaSeleccionada.cliente_apellidos}, {citaSeleccionada.cliente_nombre}<br/>
                <strong>Mascota:</strong> {citaSeleccionada.mascota_nombre}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Agregar Servicio</label>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      agregarServicio(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                >
                  <option value="">Seleccione un servicio...</option>
                  {servicios.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} - S/ {parseFloat(s.precio_base).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              {serviciosSeleccionados.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ marginBottom: '8px' }}>Servicios Seleccionados:</h4>
                  {serviciosSeleccionados.map((item, index) => {
                    const servicio = servicios.find(s => s.id === item.servicio_id);
                    return (
                      <div key={index} style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        padding: '8px',
                        background: '#f8f9fa',
                        borderRadius: '4px',
                        marginBottom: '4px'
                      }}>
                        <span>{servicio?.nombre} x{item.cantidad}</span>
                        <div>
                          <span style={{ marginRight: '12px' }}>
                            S/ {(parseFloat(servicio?.precio_base || 0) * item.cantidad).toFixed(2)}
                          </span>
                          <button
                            onClick={() => eliminarServicio(index)}
                            style={{
                              background: '#e74c3c',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ textAlign: 'right', marginTop: '12px', fontSize: '18px', fontWeight: 'bold' }}>
                    TOTAL: S/ {calcularTotal().toFixed(2)}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setCitaSeleccionada(null)}
                  style={{
                    padding: '12px 24px',
                    background: '#95a5a6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={generarRecibo}
                  style={{
                    padding: '12px 24px',
                    background: '#27ae60',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Generar Recibo
                </button>
              </div>
            </div>
          ) : (
            <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3 style={{ marginBottom: '16px', color: '#27ae60' }}>Recibo Generado</h3>
              <p><strong>Código:</strong> {reciboGenerado.codigo_unico}</p>
              <p><strong>Total:</strong> S/ {parseFloat(reciboGenerado.total).toFixed(2)}</p>
              <p><strong>Estado:</strong> {reciboGenerado.estado}</p>

              <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => descargarPDF('recibo')}
                  style={{
                    padding: '10px 20px',
                    background: '#3498db',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Descargar Recibo PDF
                </button>
                <button
                  onClick={() => descargarPDF('voucher')}
                  style={{
                    padding: '10px 20px',
                    background: '#9b59b6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Descargar Voucher PDF
                </button>
              </div>

              {reciboGenerado.estado === 'pendiente' && (
                <div style={{ marginTop: '24px', padding: '16px', background: '#f8f9fa', borderRadius: '4px' }}>
                  <h4 style={{ marginBottom: '12px' }}>Registrar Pago</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px' }}>Monto</label>
                      <input
                        type="number"
                        step="0.01"
                        value={pagoData.monto}
                        onChange={(e) => setPagoData({...pagoData, monto: e.target.value})}
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px' }}>Método</label>
                      <select
                        value={pagoData.metodo_pago}
                        onChange={(e) => setPagoData({...pagoData, metodo_pago: e.target.value})}
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                      >
                        <option value="efectivo">Efectivo</option>
                        <option value="tarjeta">Tarjeta</option>
                        <option value="transferencia">Transferencia</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '4px' }}>Referencia</label>
                      <input
                        type="text"
                        value={pagoData.referencia}
                        onChange={(e) => setPagoData({...pagoData, referencia: e.target.value})}
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={registrarPago}
                    style={{
                      padding: '10px 24px',
                      background: '#27ae60',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Registrar Pago
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Recibos;
