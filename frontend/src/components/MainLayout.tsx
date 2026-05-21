import React, { useState, useEffect } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button } from 'antd';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
  DatabaseOutlined,
  LogoutOutlined,
  ProfileOutlined,
  GlobalOutlined,
  MenuOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import ThemeControls from './ThemeControls';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 992);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const getDefaultRoute = (): string => {
    if (user?.role === 'CLIENT') return '/app/profile';
    if (user?.role === 'MASTER') return '/app/orders';
    return '/app/dashboard';
  };

  const getMenuItems = (): MenuProps['items'] => {
    const items: MenuProps['items'] = [
      { key: '/', icon: <GlobalOutlined />, label: 'На сайт' },
    ];
    if (user?.role === 'ADMIN') {
      items.push(
        { key: '/app/dashboard', icon: <DashboardOutlined />, label: 'Дашборд' },
        { key: '/app/orders', icon: <ShoppingOutlined />, label: 'Заказы' },
        { key: '/app/clients', icon: <UserOutlined />, label: 'Пользователи' },
        { key: '/app/warehouse', icon: <DatabaseOutlined />, label: 'Склад' },
      );
    }
    if (user?.role === 'MASTER') {
      items.push(
        { key: '/app/orders', icon: <ShoppingOutlined />, label: 'Заказы' },
        { key: '/app/warehouse', icon: <DatabaseOutlined />, label: 'Материалы' },
      );
    }
    if (user?.role === 'CLIENT') {
      items.push(
        { key: '/app/my-orders', icon: <ShoppingOutlined />, label: 'Мои заказы' },
        { key: '/app/profile', icon: <ProfileOutlined />, label: 'Профиль' },
      );
    }
    return items;
  };

  const userMenuItems: MenuProps['items'] = [
    { key: 'info', label: `${user?.lastName} ${user?.firstName}`, disabled: true },
    {
      key: 'role',
      label: user?.role === 'ADMIN' ? 'Администратор' : user?.role === 'MASTER' ? 'Мастер' : 'Клиент',
      disabled: true,
    },
    { type: 'divider' },
    ...(user?.role === 'CLIENT'
      ? [{
          key: 'profile',
          label: 'Профиль',
          icon: <ProfileOutlined />,
          onClick: () => navigate('/app/profile'),
        }]
      : []),
    { key: 'site', label: 'На сайт', icon: <GlobalOutlined />, onClick: () => navigate('/') },
    { type: 'divider' },
    { key: 'logout', label: 'Выйти', icon: <LogoutOutlined />, danger: true, onClick: logout },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === '/') navigate('/');
    else navigate(key);
  };

  const roleLabel =
    user?.role === 'ADMIN' ? 'Администратор' : user?.role === 'MASTER' ? 'Мастер' : 'Клиент';

  return (
    <Layout className="app-shell">
      <div
        className={`sidebar-overlay ${mobileOpen && isMobile ? 'sidebar-overlay--visible' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden
      />
      <Sider
        className={`app-sidebar ${isMobile && !mobileOpen ? 'app-sidebar--closed' : ''}`}
        width={260}
        collapsedWidth={0}
        collapsed={false}
        trigger={null}
        theme="light"
        breakpoint="lg"
        onBreakpoint={(broken) => setIsMobile(broken)}
      >
        <div className="app-sidebar__inner">
          <div className="sidebar-brand" onClick={() => navigate(getDefaultRoute())}>
            <span className="sidebar-brand__mark">MS</span>
            <span className="sidebar-brand__name">МебельСервис</span>
          </div>

          <nav className="app-sidebar__nav">
            <Menu
              mode="inline"
              selectedKeys={[location.pathname]}
              items={getMenuItems()}
              onClick={handleMenuClick}
              className="app-sidebar__menu"
            />
          </nav>

          <div className="app-sidebar__footer">
            <div className="app-sidebar__user">
              <Avatar size={36} icon={<UserOutlined />} className="app-sidebar__avatar" />
              <div className="app-sidebar__user-info">
                <span className="app-sidebar__user-name">{user?.firstName} {user?.lastName}</span>
                <span className="app-sidebar__user-role">{roleLabel}</span>
              </div>
            </div>
            <Button
              type="default"
              danger
              block
              icon={<LogoutOutlined />}
              onClick={logout}
              className="app-sidebar__logout"
            >
              Выйти
            </Button>
          </div>
        </div>
      </Sider>

      <Layout className="app-main">
        <Header className="app-header">
          <div className="app-header__left">
            {isMobile && (
              <Button
                type="text"
                icon={mobileOpen ? <CloseOutlined /> : <MenuOutlined />}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Меню"
              />
            )}
            <Link to="/">
              <Button type="text" icon={<GlobalOutlined />} className="hide-mobile">
                На сайт
              </Button>
            </Link>
          </div>
          <div className="app-header__right">
            <ThemeControls />
            <Button
              type="default"
              danger
              icon={<LogoutOutlined />}
              onClick={logout}
              className="app-header__logout-btn"
            >
              <span className="hide-mobile">Выйти</span>
            </Button>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <button type="button" className="user-menu-trigger">
                <Avatar size={32} icon={<UserOutlined />} className="user-menu-trigger__avatar" />
                <span className="hide-mobile user-menu-trigger__name">{user?.firstName}</span>
              </button>
            </Dropdown>
          </div>
        </Header>
        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
