import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { AppLayout } from './layouts/AppLayout.jsx';
import { Login } from './pages/Login.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Products } from './pages/Products.jsx';
import { ProductForm } from './pages/ProductForm.jsx';
import { Sales } from './pages/Sales.jsx';
import { NewSale } from './pages/NewSale.jsx';
import { Providers } from './pages/Providers.jsx';
import { InventoryEntries } from './pages/InventoryEntries.jsx';
import { Alerts } from './pages/Alerts.jsx';
import { Reports } from './pages/Reports.jsx';
import { Users } from './pages/Users.jsx';
import { CashClosing } from './pages/CashClosing.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/productos" element={<Products />} />
                <Route path="/productos/nuevo" element={<ProductForm />} />
                <Route path="/productos/:id/editar" element={<ProductForm />} />
                <Route path="/ventas" element={<Sales />} />
                <Route path="/ventas/nueva" element={<NewSale />} />
                <Route path="/proveedores" element={<Providers />} />
                <Route path="/entradas" element={<InventoryEntries />} />
                <Route path="/alertas" element={<Alerts />} />
                <Route path="/reportes" element={<Reports />} />
                <Route path="/usuarios" element={<Users />} />
                <Route path="/cierre-caja" element={<CashClosing />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
