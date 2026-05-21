import React, { useEffect, useState, useCallback } from 'react';
import { Card, Statistic, Table, Tag, Alert, Typography, Space, Progress, Spin } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { 
  ShoppingOutlined, 
  ToolOutlined, 
  DollarOutlined, 
  TeamOutlined, 
  WarningOutlined,
  CheckCircleOutlined,
  UserOutlined,
  StarOutlined,
} from '@ant-design/icons';
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import dayjs from 'dayjs';
import PageHeader from '../components/PageHeader';

const { Text } = Typography;

interface DashboardStats {
  newOrders: number;
  inProgress: number;
  revenue: number;
  totalOrders: number;
  completedOrders?: number;
  averageRating?: number;
  totalMaterialsCost?: number;
  totalRepairPrice?: number;
}

interface LowStockItem {
  id: number;
  name: string;
  quantity: number;
  minStock: number;
}

interface OrderItem {
  id: number;
  furnitureType: string;
  defectDesc?: string;
  status: { code: string; name: string } | null;
  totalCost: number;
  repairPrice?: number;
  createdAt: string;
  client?: { lastName: string; firstName: string };
  master?: { lastName: string; firstName: string };
  review?: { rating: number };
  isPaid?: boolean;
}

interface MasterItem {
  id: number;
  firstName: string;
  lastName: string;
  assignedTasks: Array<{ status: { code: string } }>;
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    newOrders: 0,
    inProgress: 0,
    revenue: 0,
    totalOrders: 0,
  });
  const [lowStock, setLowStock] = useState<LowStockItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);
  const [masters, setMasters] = useState<MasterItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { user } = useAuth();

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (user.role === 'ADMIN') {
        await loadAdminData();
      } else if (user.role === 'MASTER') {
        await loadMasterData();
      } else if (user.role === 'CLIENT') {
        await loadClientData();
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const loadAdminData = async (): Promise<void> => {
    try {
      const [statsRes, lowRes, ordersRes, mastersRes] = await Promise.all([
        axios.get('/reports/dashboard-stats'),
        axios.get('/materials/low-stock'),
        axios.get('/orders', { params: { limit: 10 } }),
        axios.get('/users/masters'),
      ]);
      
      setStats({
        ...statsRes.data,
        completedOrders: ordersRes.data.filter((o: OrderItem) => o.status?.code === 'COMPLETED').length,
      });
      setLowStock(lowRes.data || []);
      setRecentOrders(ordersRes.data || []);
      setMasters(mastersRes.data || []);
    } catch (error) {
      console.error('Admin data load error:', error);
    }
  };

  const loadMasterData = async (): Promise<void> => {
    try {
      const [ordersRes, lowRes] = await Promise.all([
        axios.get('/orders', { params: { masterId: user?.id } }),
        axios.get('/materials/low-stock'),
      ]);
      
      const orders: OrderItem[] = ordersRes.data || [];
      const completedOrders = orders.filter(o => o.status?.code === 'COMPLETED');
      const inProgressOrders = orders.filter(o => o.status?.code === 'IN_PROGRESS');
      
      setStats({
        newOrders: orders.filter(o => ['NEW', 'PENDING'].includes(o.status?.code || '')).length,
        inProgress: inProgressOrders.length,
        revenue: orders.reduce((sum, o) => sum + (o.totalCost || 0), 0),
        totalOrders: orders.length,
        completedOrders: completedOrders.length,
        totalRepairPrice: orders.reduce((sum, o) => sum + (o.repairPrice || 0), 0),
        averageRating: completedOrders.reduce((sum, o) => sum + (o.review?.rating || 0), 0) / (completedOrders.length || 1),
      });
      setRecentOrders(orders.slice(0, 5));
      setLowStock(lowRes.data || []);
    } catch (error) {
      console.error('Master data load error:', error);
    }
  };

  const loadClientData = async (): Promise<void> => {
    try {
      const ordersRes = await axios.get('/orders', { params: { clientId: user?.id } });
      const orders: OrderItem[] = ordersRes.data || [];
      
      const completedOrders = orders.filter(o => o.status?.code === 'COMPLETED');
      
      setStats({
        newOrders: orders.filter(o => ['NEW', 'PENDING'].includes(o.status?.code || '')).length,
        inProgress: orders.filter(o => o.status?.code === 'IN_PROGRESS').length,
        revenue: orders.reduce((sum, o) => sum + (o.totalCost || 0), 0),
        totalOrders: orders.length,
        completedOrders: completedOrders.length,
      });
      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      console.error('Client data load error:', error);
    }
  };

  const getStatusColor = (code: string): string => {
    const colors: Record<string, string> = {
      NEW: 'blue', PENDING: 'gold', IN_PROGRESS: 'orange',
      COMPLETED: 'green', CANCELLED: 'red',
    };
    return colors[code] || 'default';
  };

  const getStatusLabel = (code: string): string => {
    const labels: Record<string, string> = {
      NEW: 'Новый', PENDING: 'Ожидает', IN_PROGRESS: 'В работе',
      COMPLETED: 'Выполнен', CANCELLED: 'Отменен',
    };
    return labels[code] || code;
  };

  const completedCount = (stats.completedOrders || 0);
  const completionRate = stats.totalOrders > 0 
    ? Math.round((completedCount / stats.totalOrders) * 100) 
    : 0;

  const orderColumns: ColumnsType<OrderItem> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 70,
      render: (id: number) => <Text strong>#{id}</Text>,
    },
    {
      title: 'Тип мебели',
      dataIndex: 'furnitureType',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'Клиент',
      key: 'client',
      render: (_: unknown, record: OrderItem) => 
        record.client ? `${record.client.lastName} ${record.client.firstName}` : '—',
    },
    {
      title: 'Статус',
      width: 130,
      render: (_: unknown, record: OrderItem) => (
        <Tag color={getStatusColor(record.status?.code || '')}>
          {getStatusLabel(record.status?.code || '')}
        </Tag>
      ),
    },
    {
      title: 'Сумма',
      dataIndex: 'totalCost',
      align: 'right' as const,
      render: (value: number) => (
        <Text strong>{value ? `${value.toLocaleString()} ₽` : '—'}</Text>
      ),
    },
    {
      title: 'Дата',
      dataIndex: 'createdAt',
      width: 120,
      render: (date: string) => (
        <Text type="secondary">{dayjs(date).format('DD.MM.YY')}</Text>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="page page--wide">
      <PageHeader
        title={`Добро пожаловать, ${user?.firstName}`}
        subtitle={dayjs().format('DD MMMM YYYY')}
      />

      <div className={`stat-grid ${user?.role === 'MASTER' ? 'stat-grid--cols-3' : ''}`}>
        <div className="stat-card"><Statistic title="Новых заявок" value={stats.newOrders} prefix={<ShoppingOutlined />} /></div>
        <div className="stat-card"><Statistic title="В работе" value={stats.inProgress} prefix={<ToolOutlined />} /></div>
        <div className="stat-card"><Statistic title="Всего заказов" value={stats.totalOrders} prefix={<TeamOutlined />} /></div>
        <div className="stat-card">
          <Statistic title={user?.role === 'ADMIN' ? 'Выручка' : 'Сумма'} value={stats.revenue} suffix="₽" prefix={<DollarOutlined />} />
        </div>
        {user?.role === 'MASTER' && (
          <>
            <div className="stat-card"><Statistic title="Выполнено" value={stats.completedOrders} prefix={<CheckCircleOutlined />} /></div>
            <div className="stat-card"><Statistic title="Рейтинг" value={stats.averageRating || 0} precision={1} suffix="/5" prefix={<StarOutlined />} /></div>
          </>
        )}
      </div>

      <div className={`dashboard-grid ${user?.role === 'CLIENT' ? 'dashboard-grid--single' : ''}`} style={{ marginTop: 16 }}>
        <Card
          title={
            <Space>
              <ShoppingOutlined style={{ color: 'var(--accent)' }} />
              <span>Последние заказы</span>
            </Space>
          }
          className="panel"
          bordered={false}
          extra={<Text type="secondary">Показаны последние 10</Text>}
        >
          <Table
            dataSource={recentOrders}
            columns={orderColumns}
            rowKey="id"
            pagination={false}
            size="middle"
          />
        </Card>

        {user?.role !== 'CLIENT' && (
          <div className="dashboard-sidebar">
            {user?.role === 'ADMIN' && masters.length > 0 && (
              <Card
                title={
                  <Space>
                    <TeamOutlined style={{ color: 'var(--accent)' }} />
                    <span>Загруженность мастеров</span>
                  </Space>
                }
                className="panel"
                bordered={false}
              >
                {masters.map((master) => {
                  const activeCount = master.assignedTasks?.filter(
                    (t) => ['NEW', 'PENDING', 'IN_PROGRESS'].includes(t.status?.code)
                  ).length || 0;
                  const totalCount = master.assignedTasks?.length || 0;
                  const loadPercent = totalCount > 0
                    ? Math.round((activeCount / Math.max(totalCount, 1)) * 100)
                    : 0;

                  return (
                    <div key={master.id} className="master-item">
                      <Space>
                        <div className="master-avatar">
                          <UserOutlined />
                        </div>
                        <div style={{ flex: 1 }}>
                          <Text strong>{master.lastName} {master.firstName}</Text>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            Активных: {activeCount} из {totalCount}
                          </div>
                          <Progress
                            percent={Math.min(loadPercent, 100)}
                            size="small"
                            strokeColor={loadPercent > 80 ? 'var(--border-strong)' : 'var(--accent)'}
                            style={{ marginTop: 4 }}
                          />
                        </div>
                      </Space>
                    </div>
                  );
                })}
              </Card>
            )}

            {lowStock.length > 0 && (
              <Alert
                message={
                  <Space>
                    <WarningOutlined />
                    <Text strong>Низкие остатки материалов</Text>
                  </Space>
                }
                description={
                  <div className="low-stock-list">
                    {lowStock.map((item) => (
                      <div key={item.id} className="low-stock-item">
                        <Text>{item.name}</Text>
                        <Tag color="error">
                          {item.quantity} / {item.minStock}
                        </Tag>
                      </div>
                    ))}
                  </div>
                }
                type="warning"
                showIcon={false}
                className="custom-alert"
              />
            )}

            <Card
              title={
                <Space>
                  <CheckCircleOutlined style={{ color: 'var(--accent)' }} />
                  <span>Эффективность</span>
                </Space>
              }
              className="panel"
              bordered={false}
            >
              <Statistic
                title="Выполнено заказов"
                value={completedCount}
                suffix={`/ ${stats.totalOrders}`}
                valueStyle={{ color: 'var(--text)' }}
              />
              {stats.totalOrders > 0 && (
                <Progress
                  percent={completionRate}
                  strokeColor="var(--accent)"
                  style={{ marginTop: 16 }}
                />
              )}
            </Card>
          </div>
        )}
      </div>

    </div>
  );
};

export default DashboardPage;