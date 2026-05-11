import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/clientes', label: 'Clientes' },
    { path: '/mascotas', label: 'Mascotas' },
    { path: '/servicios', label: 'Servicios' },
    { path: '/citas', label: 'Citas' },
    { path: '/recibos', label: 'Recibos' },
    ...(isAdmin ? [{ path: '/reportes', label: 'Reportes' }] : []),
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: '250px', background: '#2c3e50', color: 'white', padding: '20px' }}>
        <h2 style={{ marginBottom: '30px', textAlign: 'center' }}>Veterinaria</h2>
        <nav>
          {menuItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'block',
                padding: '12px 16px',
                color: 'white',
                textDecoration: 'none',
                background: location.pathname === item.path ? '#34495e' : 'transparent',
                borderRadius: '4px',
                marginBottom: '4px'
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: '30px', borderTop: '1px solid #34495e' }}>
          <p style={{ fontSize: '14px', marginBottom: '10px' }}>
            {user?.nombre} {user?.apellidos}
          </p>
          <p style={{ fontSize: '12px', color: '#bdc3c7', marginBottom: '15px' }}>
            Rol: {user?.rol}
          </p>
          <button
            onClick={logout}
            style={{
              width: '100%',
              padding: '10px',
              background: '#e74c3c',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </aside>
      <main style={{ flex: 1, padding: '30px', background: '#ecf0f1' }}>
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
