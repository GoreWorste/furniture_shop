import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme as antdTheme } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme, getAntThemeTokens } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import OrdersPage from './pages/OrdersPage';
import ClientsPage from './pages/ClientsPage';
import WarehousePage from './pages/WarehousePage';
import MainLayout from './components/MainLayout';
import PrivateRoute from './components/PrivateRoute';
import MyOrdersPage from './pages/MyOrdersPage';
import ProfilePage from './pages/ProfilePage';
import './styles/global.css';

const AppRoutes: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="app-loader">
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="app-loader__dot" />
          <span className="app-loader__dot" />
          <span className="app-loader__dot" />
        </div>
        <span className="app-loader__text">Загрузка</span>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/app" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/app" replace /> : <RegisterPage />} />

      <Route path="/app" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
        <Route index element={
          user?.role === 'CLIENT' ? <Navigate to="/app/profile" replace /> :
          user?.role === 'MASTER' ? <Navigate to="/app/orders" replace /> :
          <Navigate to="/app/dashboard" replace />
        } />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="warehouse" element={<WarehousePage />} />
        {user?.role === 'ADMIN' && <Route path="clients" element={<ClientsPage />} />}
        {user?.role === 'CLIENT' && (
          <>
            <Route path="my-orders" element={<MyOrdersPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </>
        )}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const ThemedApp: React.FC = () => {
  const { theme, accessible } = useTheme();
  const tokens = getAntThemeTokens(theme, accessible);

  return (
    <ConfigProvider
      locale={ruRU}
      theme={{
        algorithm: theme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: tokens,
        components: {
          Button: { primaryShadow: 'none', defaultShadow: 'none' },
          Card: { boxShadowTertiary: 'none' },
          Table: { headerBg: tokens.colorBgLayout },
          Modal: {
            titleColor: tokens.colorTextHeading,
            contentBg: tokens.colorBgElevated,
            headerBg: tokens.colorBgElevated,
            footerBg: tokens.colorBgElevated,
          },
          Message: {
            contentBg: tokens.colorBgElevated,
            colorText: tokens.colorText,
          },
          Notification: {
            colorText: tokens.colorText,
            colorTextHeading: tokens.colorTextHeading,
          },
          Form: {
            labelColor: tokens.colorText,
          },
        },
      }}
    >
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
};

const App: React.FC = () => (
  <ThemeProvider>
    <ThemedApp />
  </ThemeProvider>
);

export default App;
