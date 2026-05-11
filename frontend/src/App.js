import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Mascotas from './pages/Mascotas';
import Servicios from './pages/Servicios';
import Citas from './pages/Citas';
import NuevaCita from './pages/NuevaCita';
import Recibos from './pages/Recibos';
import Reportes from './pages/Reportes';

function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="mascotas" element={<Mascotas />} />
          <Route path="servicios" element={<Servicios />} />
          <Route path="citas" element={<Citas />} />
          <Route path="citas/nueva" element={<NuevaCita />} />
          <Route path="recibos" element={<Recibos />} />
          <Route path="reportes" element={<Reportes />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
