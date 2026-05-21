import React, { useState, useEffect, useCallback } from 'react';
import {
  Table, Button, Tag, Space, Select, Input, message, Card, Modal,
  Form, InputNumber, Descriptions, Statistic, Tabs, Typography, Divider,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined, ExportOutlined, UserAddOutlined, PlayCircleOutlined,
  CheckCircleOutlined, StopOutlined, EyeOutlined, ShoppingOutlined,
  SearchOutlined, PhoneOutlined, CheckOutlined, RollbackOutlined
} from '@ant-design/icons';
import axios from '../lib/axios';
import dayjs from 'dayjs';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import { getAllowedNextStatusCodes } from '../utils/orderStatus';

const { Text } = Typography;
const { TextArea } = Input;

interface OrderType {
  id: number;
  client: { id: number; lastName: string; firstName: string; phone: string } | null;
  master: { id: number; lastName: string; firstName: string } | null;
  status: { id: number; code: string; name: string };
  furnitureType: string;
  defectDesc: string;
  totalCost: number;
  repairPrice: number;
  createdAt: string;
  pickupAddress: string | null;
  deliveryAddress: string | null;
  selfDelivery: boolean;
  isPaid: boolean;
  photos: Array<{ id: number; path: string }>;
  writeOffs: Array<{ id: number; material: { name: string; purchasePrice: number }; quantity: number }>;
  statusHistory: Array<{ id: number; status: { name: string }; changedAt: string; user: { lastName: string; firstName: string } | null }>;
  masterId: number | null;
  clientId: number;
  category: { id: number; name: string; basePrice: number } | null;
  review: { id: number; rating: number; comment: string } | null;
}

interface MaterialType {
  id: number;
  name: string;
  article: string;
  unit: string;
  quantity: number;
  purchasePrice: number;
  minStock: number;
}

interface StatusType {
  id: number;
  code: string;
  name: string;
}

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [masters, setMasters] = useState<any[]>([]);
  const [statuses, setStatuses] = useState<StatusType[]>([]);
  const [materials, setMaterials] = useState<MaterialType[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const [orderTab, setOrderTab] = useState<'active' | 'history'>('active');
  const [searchText, setSearchText] = useState('');
  const [createVisible, setCreateVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [assignVisible, setAssignVisible] = useState(false);
  const [materialVisible, setMaterialVisible] = useState(false);
  const [selected, setSelected] = useState<OrderType | null>(null);
  const [form] = Form.useForm();
  const [materialForm] = Form.useForm();
  const { user } = useAuth();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { ...filters };
      if (user?.role === 'MASTER') {
        params.scope = 'all';
      }
      if (user?.role === 'ADMIN') {
        if (orderTab === 'active') params.active = true;
        else params.history = true;
      }
      const res = await axios.get('/orders', { params });
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch {
      message.error('Ошибка загрузки заказов');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [filters, user, orderTab]);

  useEffect(() => {
    if (user) fetchOrders();
  }, [fetchOrders, user]);

  useEffect(() => {
    const loadData = async () => {
      try {
        if (user?.role === 'ADMIN') {
          const [clientsRes, mastersRes] = await Promise.all([
            axios.get('/users/clients'),
            axios.get('/users/masters'),
          ]);
          setClients(clientsRes.data || []);
          setMasters(mastersRes.data || []);
        }
        const [statusesRes, categoriesRes] = await Promise.all([
          axios.get('/orders/statuses'),
          axios.get('/orders/categories'),
        ]);
        setStatuses(statusesRes.data || []);
        setCategories(categoriesRes.data || []);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, [user]);

  const fetchMaterials = async () => {
    try {
      const res = await axios.get('/materials');
      setMaterials(res.data || []);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const handleExport = async () => {
    try {
      const params: any = {};
      if (user?.role === 'MASTER') params.masterId = user.id;
      const res = await axios.get('/reports/export-orders', { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `orders_${dayjs().format('YYYY-MM-DD')}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      message.success('Экспорт выполнен');
    } catch {
      message.error('Ошибка экспорта');
    }
  };

  const handleCreate = async (values: any) => {
    try {
      const cat = categories.find(c => c.id === values.categoryId);
      await axios.post('/orders', {
        clientId: values.clientId,
        categoryId: values.categoryId,
        furnitureType: values.furnitureType,
        defectDesc: values.defectDesc,
        repairPrice: cat?.basePrice || 0,
        pickupAddress: values.pickupAddress,
        deliveryAddress: values.deliveryAddress,
        desiredDate: values.desiredDate?.format('YYYY-MM-DD'),
      });
      message.success('Заказ создан');
      setCreateVisible(false);
      form.resetFields();
      fetchOrders();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Ошибка');
    }
  };

  const handleAssign = async (values: { masterId: number }) => {
    if (!selected) return;
    try {
      await axios.patch(`/orders/${selected.id}/assign`, values);
      message.success('Мастер назначен');
      setAssignVisible(false);
      fetchOrders();
    } catch {
      message.error('Ошибка');
    }
  };

  const handleAccept = async (orderId: number) => {
    try {
      await axios.patch(`/orders/${orderId}/accept`);
      message.success('Заказ принят');
      fetchOrders();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Не удалось принять заказ');
    }
  };

  const handleRelease = async (orderId: number) => {
    try {
      await axios.patch(`/orders/${orderId}/release`);
      message.success('Заказ возвращён в общий пул');
      fetchOrders();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Ошибка');
    }
  };

  const handleStatus = async (orderId: number, statusCode: string) => {
    try {
      const st = statuses.find(s => s.code === statusCode);
      if (!st) return;
      await axios.patch(`/orders/${orderId}/status`, { statusId: st.id, userId: user?.id });
      message.success('Статус изменён');
      if (selected?.id === orderId) {
        const updated = await axios.get(`/orders/${orderId}`);
        setSelected(updated.data);
      }
      fetchOrders();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'Ошибка смены статуса');
    }
  };

  const renderStatusActions = (r: OrderType) => {
    const allowed = getAllowedNextStatusCodes(r.status?.code || '');
    if (!allowed.length) return null;
    return (
      <Select
        size="small"
        placeholder="Сменить статус"
        style={{ minWidth: 150 }}
        onChange={(code) => handleStatus(r.id, code)}
        value={undefined}
      >
        {allowed.map((code) => {
          const st = statuses.find(s => s.code === code);
          return st ? <Select.Option key={code} value={code}>{st.name}</Select.Option> : null;
        })}
      </Select>
    );
  };

  const handleAddMaterial = async (values: { materialId: number; quantity: number }) => {
    if (!selected) return;
    try {
      await axios.post(`/orders/${selected.id}/materials`, values);
      message.success('Материал списан');
      setMaterialVisible(false);
      materialForm.resetFields();
      const updated = await axios.get(`/orders/${selected.id}`);
      setSelected(updated.data);
      fetchOrders();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Ошибка');
    }
  };

  const getStatusColor = (code: string) => {
    const c: Record<string, string> = { NEW: 'blue', PENDING: 'gold', IN_PROGRESS: 'orange', COMPLETED: 'green', CANCELLED: 'red' };
    return c[code] || 'default';
  };

  const filteredOrders = orders.filter(o => {
    if (!searchText) return true;
    const s = searchText.toLowerCase();
    const clientName = `${o.client?.lastName || ''} ${o.client?.firstName || ''}`.toLowerCase();
    return clientName.includes(s) || o.furnitureType.toLowerCase().includes(s) || String(o.id).includes(s);
  });

  const columns: ColumnsType<OrderType> = [
    { title: 'ID', dataIndex: 'id', width: 60, render: (id: number) => <Text strong>#{id}</Text> },
    {
      title: 'Клиент',
      key: 'client',
      render: (_: any, r: OrderType) => r.client ? (
        <div>
          <div>{r.client.lastName} {r.client.firstName}</div>
          <Text type="secondary" style={{ fontSize: 12 }}><PhoneOutlined /> {r.client.phone}</Text>
        </div>
      ) : '—',
    },
    { title: 'Тип', dataIndex: 'furnitureType' },
    { title: 'Категория', key: 'cat', render: (_: any, r: OrderType) => <Tag color="purple">{r.category?.name || '—'}</Tag> },
    { title: 'Статус', width: 120, render: (_: any, r: OrderType) => <Tag color={getStatusColor(r.status?.code)}>{r.status?.name}</Tag> },
    {
      title: 'Мастер',
      key: 'master',
      width: 160,
      render: (_: any, r: OrderType) => {
        if (r.master) {
          const isMe = r.masterId === user?.id;
          return (
            <Tag color={isMe ? 'green' : 'default'}>
              {r.master.lastName} {r.master.firstName}
              {!isMe && user?.role === 'MASTER' ? ' (занят)' : ''}
            </Tag>
          );
        }
        if (user?.role === 'ADMIN' && ['NEW', 'PENDING'].includes(r.status?.code)) {
          return (
            <Button size="small" type="link" icon={<UserAddOutlined />}
              onClick={() => { setSelected(r); setAssignVisible(true); }}>
              Назначить
            </Button>
          );
        }
        return <Tag color="blue">Свободен</Tag>;
      },
    },
    { title: 'Сумма', dataIndex: 'totalCost', render: (v: number) => <Text strong>{Number(v).toLocaleString()} ₽</Text> },
    { title: 'Дата', dataIndex: 'createdAt', render: (d: string) => dayjs(d).format('DD.MM.YY') },
    {
      title: 'Действия',
      width: 320,
      render: (_: any, r: OrderType) => (
        <Space wrap size="small">
          <Button size="small" icon={<EyeOutlined />} onClick={async () => {
            try { const res = await axios.get(`/orders/${r.id}`); setSelected(res.data); setDetailVisible(true); } catch {}
          }}>Детали</Button>

          {user?.role === 'MASTER' && r.status?.code === 'NEW' && !r.masterId && (
            <Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => handleAccept(r.id)}>
              Принять
            </Button>
          )}

          {user?.role === 'MASTER' && r.masterId === user.id && (
            <>
              {r.status?.code === 'PENDING' && (
                <Button size="small" type="primary" icon={<PlayCircleOutlined />} onClick={() => handleStatus(r.id, 'IN_PROGRESS')}>
                  Начать
                </Button>
              )}
              {r.status?.code === 'IN_PROGRESS' && (
                <>
                  <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => handleStatus(r.id, 'COMPLETED')}>
                    Завершить
                  </Button>
                  <Button size="small" onClick={() => { fetchMaterials(); setSelected(r); setMaterialVisible(true); }}>
                    Материалы
                  </Button>
                </>
              )}
              {['PENDING', 'IN_PROGRESS'].includes(r.status?.code) && (
                <Button size="small" danger icon={<RollbackOutlined />} onClick={() => handleRelease(r.id)}>
                  Отказаться
                </Button>
              )}
            </>
          )}

          {user?.role === 'ADMIN' && renderStatusActions(r)}

          {user?.role === 'ADMIN' && getAllowedNextStatusCodes(r.status?.code || '').includes('CANCELLED') && (
            <Button size="small" danger icon={<StopOutlined />} onClick={() => handleStatus(r.id, 'CANCELLED')}>
              Отменить
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const totalRevenue = orders.filter(o => o.isPaid).reduce((s, o) => s + Number(o.totalCost || 0), 0);

  return (
    <div className="page page--wide">
      <PageHeader
        title={<><ShoppingOutlined /> {user?.role === 'MASTER' ? 'Заказы' : 'Управление заказами'}</>}
        subtitle={user?.role === 'MASTER' ? 'Все заявки: свободные и назначенные' : 'Все заказы системы'}
      />

      {user?.role === 'ADMIN' ? (
        <div className="stat-grid stat-grid--cols-3">
          <div className="stat-card"><Statistic title={orderTab === 'active' ? 'Активных' : 'В истории'} value={orders.length} /></div>
          <div className="stat-card"><Statistic title="Свободных" value={orders.filter(o => o.status?.code === 'NEW' && !o.masterId).length} /></div>
          <div className="stat-card"><Statistic title="В работе" value={orders.filter(o => o.status?.code === 'IN_PROGRESS').length} /></div>
          {orderTab === 'active' ? (
            <>
              <div className="stat-card"><Statistic title="Ожидают" value={orders.filter(o => o.status?.code === 'PENDING').length} /></div>
              <div className="stat-card"><Statistic title="Новых" value={orders.filter(o => o.status?.code === 'NEW').length} /></div>
              <div className="stat-card"><Statistic title="Оплачено (вкладка)" value={totalRevenue} suffix="₽" precision={0} /></div>
            </>
          ) : (
            <>
              <div className="stat-card"><Statistic title="Выполнено" value={orders.filter(o => o.status?.code === 'COMPLETED').length} /></div>
              <div className="stat-card"><Statistic title="Отменено" value={orders.filter(o => o.status?.code === 'CANCELLED').length} /></div>
              <div className="stat-card"><Statistic title="Выручка" value={totalRevenue} suffix="₽" precision={0} /></div>
            </>
          )}
        </div>
      ) : (
        <div className="stat-grid stat-grid--cols-3">
          <div className="stat-card"><Statistic title="Всего" value={orders.length} /></div>
          <div className="stat-card"><Statistic title="Свободных" value={orders.filter(o => o.status?.code === 'NEW' && !o.masterId).length} /></div>
          <div className="stat-card"><Statistic title="Мои" value={orders.filter(o => o.masterId === user?.id).length} /></div>
        </div>
      )}

      <Card className="panel" variant="borderless">
        {user?.role === 'ADMIN' && (
          <Tabs
            className="orders-tabs"
            activeKey={orderTab}
            onChange={(k) => {
              setOrderTab(k as 'active' | 'history');
              setFilters({});
            }}
            items={[
              { key: 'active', label: 'Активные заказы' },
              { key: 'history', label: 'История заказов' },
            ]}
          />
        )}

        <div className="orders-toolbar">
          {user?.role === 'ADMIN' && orderTab === 'active' && (
            <>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateVisible(true)}>Создать заказ</Button>
              <Button icon={<ExportOutlined />} onClick={handleExport}>Экспорт</Button>
              <Select placeholder="Мастер" allowClear onChange={(v) => setFilters({ ...filters, masterId: v })}>
                {masters.map(m => <Select.Option key={m.id} value={m.id}>{m.lastName} {m.firstName}</Select.Option>)}
              </Select>
              <Input prefix={<SearchOutlined />} placeholder="Поиск..." value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
            </>
          )}
          {user?.role === 'ADMIN' && orderTab === 'history' && (
            <>
              <Button icon={<ExportOutlined />} onClick={handleExport}>Экспорт</Button>
              <Input prefix={<SearchOutlined />} placeholder="Поиск в истории..." value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
            </>
          )}
          {user?.role === 'MASTER' && (
            <>
              <Button icon={<ExportOutlined />} onClick={handleExport}>Экспорт</Button>
              <Input prefix={<SearchOutlined />} placeholder="Поиск..." value={searchText} onChange={e => setSearchText(e.target.value)} allowClear />
            </>
          )}
        </div>

        <div className="table-scroll-hint">
          <Table
            columns={columns}
            dataSource={filteredOrders}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1280 }}
            pagination={{ pageSize: 10, showSizeChanger: true, responsive: true }}
            locale={{ emptyText: orderTab === 'history' ? 'История пуста' : 'Нет активных заказов' }}
          />
        </div>
      </Card>

      <Modal title="Создать заказ" open={createVisible} onCancel={() => setCreateVisible(false)} footer={null} width={600}>
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="clientId" label="Клиент" rules={[{ required: true }]}>
            <Select showSearch optionFilterProp="children">
              {clients.map(c => <Select.Option key={c.id} value={c.id}>{c.lastName} {c.firstName} — {c.phone}</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="categoryId" label="Категория" rules={[{ required: true }]}>
            <Select onChange={(v) => { const c = categories.find(x => x.id === v); if (c) form.setFieldsValue({ furnitureType: c.name }); }}>
              {categories.map(c => <Select.Option key={c.id} value={c.id}>{c.name} — от {Number(c.basePrice).toLocaleString()} ₽</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="furnitureType" label="Тип мебели" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="defectDesc" label="Описание" rules={[{ required: true }]}><TextArea rows={4} /></Form.Item>
          <Button type="primary" htmlType="submit" block size="large">Создать</Button>
        </Form>
      </Modal>

      <Modal title={`Заказ #${selected?.id || ''}`} open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={700}>
        {selected && (
          <>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Тип">{selected.furnitureType}</Descriptions.Item>
              <Descriptions.Item label="Статус"><Tag color={getStatusColor(selected.status?.code)}>{selected.status?.name}</Tag></Descriptions.Item>
              <Descriptions.Item label="Клиент">{selected.client?.lastName} {selected.client?.firstName}</Descriptions.Item>
              <Descriptions.Item label="Телефон клиента"><PhoneOutlined /> {selected.client?.phone || '—'}</Descriptions.Item>
              <Descriptions.Item label="Мастер">{selected.master ? `${selected.master.lastName} ${selected.master.firstName}` : 'Не назначен'}</Descriptions.Item>
              <Descriptions.Item label="Адрес забора">{selected.pickupAddress || '—'}</Descriptions.Item>
              <Descriptions.Item label="Сумма">{Number(selected.totalCost).toLocaleString()} ₽</Descriptions.Item>
              <Descriptions.Item label="Оплата">{selected.isPaid ? 'Да' : 'Нет'}</Descriptions.Item>
              <Descriptions.Item label="Описание">{selected.defectDesc}</Descriptions.Item>
              <Descriptions.Item label="Дата">{dayjs(selected.createdAt).format('DD.MM.YYYY HH:mm')}</Descriptions.Item>
            </Descriptions>

            {user?.role === 'ADMIN' && getAllowedNextStatusCodes(selected.status?.code || '').length > 0 && (
              <>
                <Divider />
                <Text strong>Смена статуса (только вперёд)</Text>
                <Space wrap style={{ marginTop: 12 }}>
                  {getAllowedNextStatusCodes(selected.status?.code || '').map((code) => {
                    const st = statuses.find(s => s.code === code);
                    return (
                      <Button key={code} onClick={() => handleStatus(selected.id, code)}>
                        → {st?.name || code}
                      </Button>
                    );
                  })}
                </Space>
                {!selected.masterId && getAllowedNextStatusCodes(selected.status?.code || '').includes('PENDING') && (
                  <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                    Для статуса «Ожидает» сначала назначьте мастера
                  </Text>
                )}
              </>
            )}
          </>
        )}
      </Modal>

      <Modal title="Назначить мастера" open={assignVisible} onCancel={() => setAssignVisible(false)} footer={null}>
        <Form onFinish={handleAssign} layout="vertical">
          <Form.Item name="masterId" label="Мастер" rules={[{ required: true }]}>
            <Select>{masters.map(m => <Select.Option key={m.id} value={m.id}>{m.lastName} {m.firstName}</Select.Option>)}</Select>
          </Form.Item>
          <Button type="primary" htmlType="submit" block>Назначить</Button>
        </Form>
      </Modal>

      <Modal title="Списать материал" open={materialVisible} onCancel={() => setMaterialVisible(false)} footer={null}>
        <Form form={materialForm} onFinish={handleAddMaterial} layout="vertical">
          <Form.Item name="materialId" label="Материал" rules={[{ required: true }]}>
            <Select>{materials.map(m => <Select.Option key={m.id} value={m.id}>{m.name} (ост: {m.quantity} {m.unit})</Select.Option>)}</Select>
          </Form.Item>
          <Form.Item name="quantity" label="Количество" rules={[{ required: true }]}>
            <InputNumber min={0.1} step={0.1} style={{ width: '100%' }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>Списать</Button>
        </Form>
      </Modal>

    </div>
  );
};

export default OrdersPage;
