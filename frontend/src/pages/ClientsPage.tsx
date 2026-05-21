import React, { useState, useEffect, useCallback } from 'react';
import { 
  Table, Card, Space, Input, Button, Modal, Form, message, Tag, 
  Descriptions, Popconfirm, Avatar, Statistic, Row, Col, Typography, Tooltip, Tabs
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { 
  SearchOutlined, UserAddOutlined, EyeOutlined, BlockOutlined, 
  CheckCircleOutlined, PhoneOutlined, MailOutlined, TeamOutlined,
  EditOutlined, DeleteOutlined, UserOutlined, EnvironmentOutlined,
  ShoppingOutlined, ToolOutlined
} from '@ant-design/icons';
import axios from '../lib/axios';
import dayjs from 'dayjs';
import PageHeader from '../components/PageHeader';

const { Text, Title } = Typography;

interface ClientType {
  id: number;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: string;
  address?: string;
  isLocked?: boolean;
  createdAt?: string;
  orders?: Array<{
    id: number;
    furnitureType: string;
    status: { code: string; name: string };
    totalCost: number;
    createdAt: string;
    isPaid: boolean;
  }>;
  clientProfile?: {
    address?: string;
    firstOrder?: string;
    note?: string;
  };
}

interface OrderHistoryType {
  id: number;
  furnitureType: string;
  status: { code: string; name: string };
  totalCost: number;
  createdAt: string;
  isPaid: boolean;
}

interface MasterType {
  id: number;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  isLocked?: boolean;
  createdAt?: string;
  assignedTasks?: Array<{ id: number; status: { code: string } }>;
}

const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<ClientType[]>([]);
  const [masters, setMasters] = useState<MasterType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [mastersLoading, setMastersLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [masterSearch, setMasterSearch] = useState<string>('');
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [masterModalVisible, setMasterModalVisible] = useState<boolean>(false);
  const [detailVisible, setDetailVisible] = useState<boolean>(false);
  const [editVisible, setEditVisible] = useState<boolean>(false);
  const [masterEditVisible, setMasterEditVisible] = useState<boolean>(false);
  const [selectedClient, setSelectedClient] = useState<ClientType | null>(null);
  const [selectedMaster, setSelectedMaster] = useState<MasterType | null>(null);
  const [form] = Form.useForm();
  const [masterForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [masterEditForm] = Form.useForm();

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/users/clients');
      setClients(res.data || []);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMasters = useCallback(async () => {
    setMastersLoading(true);
    try {
      const res = await axios.get('/users/masters');
      setMasters(res.data || []);
    } catch (error) {
      console.error('Error fetching masters:', error);
    } finally {
      setMastersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
    fetchMasters();
  }, [fetchClients, fetchMasters]);

  const handleCreate = async (values: Record<string, string>): Promise<void> => {
    try {
      let phone = values.phone;
      if (!phone.startsWith('+7')) {
        phone = phone.startsWith('8') ? '+7' + phone.substring(1) : '+7' + phone;
      }
      await axios.post('/auth/register', { ...values, phone });
      message.success('Клиент успешно создан');
      setModalVisible(false);
      form.resetFields();
      fetchClients();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Ошибка создания клиента');
    }
  };

  const openClientEdit = (record: ClientType) => {
    setSelectedClient(record);
    editForm.setFieldsValue({
      firstName: record.firstName,
      lastName: record.lastName,
      email: record.email,
      phone: record.phone,
      address: record.clientProfile?.address || record.address || '',
    });
    setEditVisible(true);
  };

  const handleEdit = async (values: Record<string, string>): Promise<void> => {
    if (!selectedClient) return;
    try {
      await axios.patch(`/users/${selectedClient.id}`, values);
      message.success('Данные клиента обновлены');
      setEditVisible(false);
      fetchClients();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'Ошибка обновления');
    }
  };

  const handleBlock = async (id: number): Promise<void> => {
    try {
      await axios.post(`/users/${id}/block`);
      message.success('Клиент заблокирован');
      fetchClients();
    } catch (error) {
      message.error('Ошибка блокировки');
    }
  };

  const handleUnblock = async (id: number): Promise<void> => {
    try {
      await axios.post(`/users/${id}/unblock`);
      message.success('Клиент разблокирован');
      fetchClients();
    } catch (error) {
      message.error('Ошибка разблокировки');
    }
  };

  const handleDelete = async (id: number): Promise<void> => {
    try {
      await axios.delete(`/users/${id}`);
      message.success('Клиент удален');
      fetchClients();
    } catch (error) {
      message.error('Ошибка удаления');
    }
  };

  const handleCreateMaster = async (values: Record<string, string>): Promise<void> => {
    try {
      let phone = values.phone;
      if (!phone.startsWith('+7')) {
        phone = phone.startsWith('8') ? '+7' + phone.substring(1) : '+7' + phone;
      }
      await axios.post('/users/masters', { ...values, phone });
      message.success('Мастер создан');
      setMasterModalVisible(false);
      masterForm.resetFields();
      fetchMasters();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Ошибка создания мастера');
    }
  };

  const openMasterEdit = (record: MasterType) => {
    setSelectedMaster(record);
    masterEditForm.setFieldsValue({
      firstName: record.firstName,
      lastName: record.lastName,
      email: record.email,
      phone: record.phone,
    });
    setMasterEditVisible(true);
  };

  const handleEditMaster = async (values: Record<string, string>): Promise<void> => {
    if (!selectedMaster) return;
    try {
      await axios.patch(`/users/${selectedMaster.id}`, values);
      message.success('Данные мастера обновлены');
      setMasterEditVisible(false);
      fetchMasters();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'Ошибка обновления');
    }
  };

  const handleDeleteMaster = async (id: number): Promise<void> => {
    try {
      await axios.delete(`/users/${id}`);
      message.success('Мастер удален');
      fetchMasters();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Ошибка удаления');
    }
  };

  const handleView = async (client: ClientType): Promise<void> => {
    try {
      const res = await axios.get(`/users/${client.id}`);
      setSelectedClient(res.data);
      setDetailVisible(true);
    } catch (error) {
      message.error('Ошибка загрузки данных');
    }
  };

  const filtered = clients.filter((c: ClientType) => {
    const name = `${c.lastName} ${c.firstName}`.toLowerCase();
    const s = search.toLowerCase();
    return name.includes(s) || c.phone.includes(s) || c.email.includes(s);
  });

  const filteredMasters = masters.filter((m: MasterType) => {
    const name = `${m.lastName} ${m.firstName}`.toLowerCase();
    const s = masterSearch.toLowerCase();
    return name.includes(s) || m.phone.includes(s) || m.email.includes(s);
  });

  const activeClients = clients.filter(c => !c.isLocked).length;
  const blockedClients = clients.filter(c => c.isLocked).length;
  const totalOrders = clients.reduce((sum, c) => sum + (c.orders?.length || 0), 0);

  const columns: ColumnsType<ClientType> = [
    {
      title: 'Клиент',
      key: 'client',
      render: (_: unknown, record: ClientType) => (
        <Space>
          <Avatar 
            size={40}
            style={{ backgroundColor: record.isLocked ? '#ef4444' : '#6366f1' }}
            icon={<UserOutlined />}
          />
          <div>
            <a onClick={() => handleView(record)} className="client-name">
              {record.lastName} {record.firstName}
            </a>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                <PhoneOutlined /> {record.phone}
              </Text>
            </div>
          </div>
        </Space>
      ),
    },
    { 
      title: 'Email', 
      dataIndex: 'email', 
      key: 'email',
      render: (v: string) => (
        <Space>
          <MailOutlined style={{ color: '#9ca3af' }} />
          <Text>{v}</Text>
        </Space>
      )
    },
    { 
      title: 'Заказов', 
      key: 'orders',
      align: 'center' as const,
      render: (_: unknown, record: ClientType) => (
        <Tag color="purple" style={{ fontSize: 13, padding: '2px 12px' }}>
          <ShoppingOutlined /> {record.orders?.length || 0}
        </Tag>
      ),
    },
    { 
      title: 'Статус', 
      key: 'status',
      align: 'center' as const,
      render: (_: unknown, record: ClientType) => 
        record.isLocked ? (
          <Tag color="error" icon={<BlockOutlined />}>Заблокирован</Tag>
        ) : (
          <Tag color="success" icon={<CheckCircleOutlined />}>Активен</Tag>
        ),
    },
    {
      title: 'Дата регистрации',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d: string) => d ? dayjs(d).format('DD.MM.YYYY') : '—',
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 280,
      render: (_: unknown, record: ClientType) => (
        <Space size="small">
          <Tooltip title="Просмотр">
            <Button size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} type="text">
              Просмотр
            </Button>
          </Tooltip>
          <Tooltip title="Редактировать">
            <Button size="small" icon={<EditOutlined />}
              onClick={() => openClientEdit(record)}>
              Ред.
            </Button>
          </Tooltip>
          {record.isLocked ? (
            <Tooltip title="Разблокировать">
              <Button size="small" icon={<CheckCircleOutlined />} 
                onClick={() => handleUnblock(record.id)}
                style={{ color: '#10b981', borderColor: '#10b981' }}>
                Разблок.
              </Button>
            </Tooltip>
          ) : (
            <Tooltip title="Заблокировать">
              <Button size="small" icon={<BlockOutlined />} danger
                onClick={() => handleBlock(record.id)}>
                Блок.
              </Button>
            </Tooltip>
          )}
          <Popconfirm 
            title="Вы уверены, что хотите удалить клиента?" 
            onConfirm={() => handleDelete(record.id)}
            okText="Да"
            cancelText="Нет"
          >
            <Tooltip title="Удалить">
              <Button size="small" danger icon={<DeleteOutlined />}>
                Удалить
              </Button>
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const orderHistoryColumns: ColumnsType<OrderHistoryType> = [
    { title: 'ID', dataIndex: 'id', key: 'id', render: (v: number) => <Text strong>#{v}</Text> },
    { title: 'Тип', dataIndex: 'furnitureType', key: 'furnitureType' },
    { 
      title: 'Статус', 
      key: 'orderStatus',
      render: (_: unknown, r: OrderHistoryType) => {
        const colors: Record<string, string> = {
          NEW: 'blue', PENDING: 'gold', IN_PROGRESS: 'orange',
          COMPLETED: 'green', CANCELLED: 'red',
        };
        return <Tag color={colors[r.status?.code] || 'default'}>{r.status?.name}</Tag>;
      }
    },
    { 
      title: 'Сумма', 
      dataIndex: 'totalCost', 
      key: 'totalCost', 
      render: (v: number) => v ? `${v.toLocaleString()} ₽` : '—' 
    },
    { 
      title: 'Оплата', 
      dataIndex: 'isPaid', 
      key: 'isPaid',
      render: (v: boolean) => v ? <Tag color="green">Да</Tag> : <Tag color="red">Нет</Tag>
    },
    { title: 'Дата', dataIndex: 'createdAt', key: 'createdAt', render: (d: string) => d ? dayjs(d).format('DD.MM.YYYY') : '—' },
  ];

  const masterColumns: ColumnsType<MasterType> = [
    {
      title: 'Мастер',
      key: 'master',
      render: (_: unknown, record: MasterType) => (
        <Space>
          <Avatar size={40} style={{ backgroundColor: '#10b981' }} icon={<ToolOutlined />} />
          <div>
            <Text strong>{record.lastName} {record.firstName}</Text>
            <div><Text type="secondary" style={{ fontSize: 12 }}><PhoneOutlined /> {record.phone}</Text></div>
          </div>
        </Space>
      ),
    },
    { title: 'Email', dataIndex: 'email', render: (v: string) => <Space><MailOutlined style={{ color: '#9ca3af' }} /><Text>{v}</Text></Space> },
    {
      title: 'Активных заказов',
      key: 'tasks',
      align: 'center' as const,
      render: (_: unknown, r: MasterType) => {
        const active = r.assignedTasks?.filter(t => ['NEW', 'PENDING', 'IN_PROGRESS'].includes(t.status?.code)).length || 0;
        return <Tag color="green"><ToolOutlined /> {active}</Tag>;
      },
    },
    {
      title: 'Статус',
      key: 'status',
      align: 'center' as const,
      render: (_: unknown, r: MasterType) =>
        r.isLocked ? <Tag color="error">Заблокирован</Tag> : <Tag color="success">Активен</Tag>,
    },
    {
      title: 'Действия',
      key: 'actions',
      width: 260,
      render: (_: unknown, record: MasterType) => (
        <Space size="small">
          <Button size="small" icon={<EditOutlined />} onClick={() => openMasterEdit(record)}>Ред.</Button>
          {record.isLocked ? (
            <Button size="small" style={{ color: '#10b981', borderColor: '#10b981' }}
              onClick={() => handleUnblock(record.id)}>Разблок.</Button>
          ) : (
            <Button size="small" danger icon={<BlockOutlined />} onClick={() => handleBlock(record.id)}>Блок.</Button>
          )}
          <Popconfirm title="Удалить мастера?" onConfirm={() => handleDeleteMaster(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="page page--wide">
      <PageHeader title="Пользователи" subtitle="Клиенты и мастера системы" />

      <Tabs defaultActiveKey="clients" items={[
        {
          key: 'clients',
          label: <span><TeamOutlined /> Клиенты ({clients.length})</span>,
          children: (
            <>
      <div className="stat-grid stat-grid--cols-4" style={{ marginBottom: 24 }}>
        <div className="stat-card"><Statistic title="Всего клиентов" value={clients.length} prefix={<TeamOutlined />} /></div>
        <div className="stat-card"><Statistic title="Активных" value={activeClients} prefix={<CheckCircleOutlined />} /></div>
        <div className="stat-card"><Statistic title="Заблокированных" value={blockedClients} prefix={<BlockOutlined />} /></div>
        <div className="stat-card"><Statistic title="Всего заказов" value={totalOrders} prefix={<ShoppingOutlined />} /></div>
      </div>

      <Card className="panel" bordered={false}>
        <Space style={{ marginBottom: 16 }} wrap size="middle">
          <Input prefix={<SearchOutlined />} placeholder="Поиск по имени, телефону или email..."
            style={{ width: 350 }} value={search} onChange={e => setSearch(e.target.value)} allowClear />
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => setModalVisible(true)}>
            Добавить клиента
          </Button>
        </Space>

        <Table columns={columns} dataSource={filtered} rowKey="id" loading={loading} scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total, range) => `${range[0]}-${range[1]} из ${total} клиентов` }} />
      </Card>
            </>
          ),
        },
        {
          key: 'masters',
          label: <span><ToolOutlined /> Мастера ({masters.length})</span>,
          children: (
            <>
              <div className="stat-grid stat-grid--cols-3" style={{ marginBottom: 24 }}>
                <div className="stat-card"><Statistic title="Всего мастеров" value={masters.length} prefix={<ToolOutlined />} /></div>
                <div className="stat-card"><Statistic title="Активных" value={masters.filter(m => !m.isLocked).length} /></div>
                <div className="stat-card"><Statistic title="В работе" value={masters.reduce((s, m) => s + (m.assignedTasks?.filter(t => t.status?.code === 'IN_PROGRESS').length || 0), 0)} /></div>
              </div>
              <Card className="panel" bordered={false}>
                <Space style={{ marginBottom: 16 }} wrap>
                  <Input prefix={<SearchOutlined />} placeholder="Поиск мастера..." style={{ width: 350 }}
                    value={masterSearch} onChange={e => setMasterSearch(e.target.value)} allowClear />
                  <Button type="primary" icon={<UserAddOutlined />} onClick={() => setMasterModalVisible(true)}>
                    Добавить мастера
                  </Button>
                </Space>
                <Table columns={masterColumns} dataSource={filteredMasters} rowKey="id" loading={mastersLoading}
                  scroll={{ x: 900 }} pagination={{ pageSize: 10 }} />
              </Card>
            </>
          ),
        },
      ]} />

      <Modal title={<Space><UserAddOutlined style={{ color: '#6366f1' }} /><span>Добавить клиента</span></Space>}
        open={modalVisible} onCancel={() => setModalVisible(false)} footer={null} width={500} className="custom-modal">
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="lastName" label="Фамилия" rules={[{ required: true }]}>
                <Input prefix={<UserOutlined />} placeholder="Иванов" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="firstName" label="Имя" rules={[{ required: true }]}>
                <Input prefix={<UserOutlined />} placeholder="Иван" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input prefix={<MailOutlined />} placeholder="email@example.com" />
          </Form.Item>
          <Form.Item name="phone" label="Телефон" rules={[{ required: true }]}>
            <Input prefix={<PhoneOutlined />} placeholder="+79000000000" />
          </Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true, min: 8 }]}>
            <Input.Password placeholder="Минимум 8 символов" />
          </Form.Item>
          <Form.Item name="address" label="Адрес">
            <Input prefix={<EnvironmentOutlined />} placeholder="Город, улица, дом" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large">Создать клиента</Button>
        </Form>
      </Modal>

      <Modal title={<Space><EditOutlined style={{ color: '#f59e0b' }} /><span>Редактировать клиента</span></Space>}
        open={editVisible} onCancel={() => setEditVisible(false)} footer={null} className="custom-modal">
        <Form form={editForm} onFinish={handleEdit} layout="vertical">
          <Row gutter={16}>
            <Col span={12}><Form.Item name="lastName" label="Фамилия"><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="firstName" label="Имя"><Input /></Form.Item></Col>
          </Row>
          <Form.Item name="email" label="Email"><Input /></Form.Item>
          <Form.Item name="phone" label="Телефон"><Input /></Form.Item>
          <Form.Item name="address" label="Адрес"><Input /></Form.Item>
          <Button type="primary" htmlType="submit" block>Сохранить изменения</Button>
        </Form>
      </Modal>

      <Modal 
        title={selectedClient ? (
          <Space>
            <Avatar size={40} style={{ backgroundColor: selectedClient.isLocked ? '#ef4444' : '#6366f1' }} icon={<UserOutlined />} />
            <span>{selectedClient.lastName} {selectedClient.firstName}</span>
          </Space>
        ) : 'Просмотр клиента'}
        open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={800} className="custom-modal">
        {selectedClient && (
          <>
            <Descriptions bordered column={2} size="small" className="client-descriptions">
              <Descriptions.Item label="Email"><MailOutlined style={{ marginRight: 8 }} />{selectedClient.email}</Descriptions.Item>
              <Descriptions.Item label="Телефон"><PhoneOutlined style={{ marginRight: 8 }} />{selectedClient.phone}</Descriptions.Item>
              <Descriptions.Item label="Адрес" span={2}>
                <EnvironmentOutlined style={{ marginRight: 8 }} />
                {selectedClient.clientProfile?.address || selectedClient.address || 'Не указан'}
              </Descriptions.Item>
              <Descriptions.Item label="Дата регистрации">
                {selectedClient.createdAt ? dayjs(selectedClient.createdAt).format('DD.MM.YYYY') : '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Статус">
                {selectedClient.isLocked ? <Tag color="error">Заблокирован</Tag> : <Tag color="success">Активен</Tag>}
              </Descriptions.Item>
              <Descriptions.Item label="Всего заказов">
                <Tag color="purple">{selectedClient.orders?.length || 0}</Tag>
              </Descriptions.Item>
              {selectedClient.clientProfile?.firstOrder && (
                <Descriptions.Item label="Первый заказ">
                  {dayjs(selectedClient.clientProfile.firstOrder).format('DD.MM.YYYY')}
                </Descriptions.Item>
              )}
            </Descriptions>

            {selectedClient.orders && selectedClient.orders.length > 0 && (
              <>
                <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>История заказов</Title>
                <Table dataSource={selectedClient.orders} columns={orderHistoryColumns} rowKey="id" pagination={false} size="small" />
              </>
            )}
          </>
        )}
      </Modal>

      <Modal title={<Space><ToolOutlined style={{ color: '#10b981' }} /><span>Добавить мастера</span></Space>}
        open={masterModalVisible} onCancel={() => setMasterModalVisible(false)} footer={null} width={500} className="custom-modal">
        <Form form={masterForm} onFinish={handleCreateMaster} layout="vertical">
          <Row gutter={16}>
            <Col span={12}><Form.Item name="lastName" label="Фамилия" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="firstName" label="Имя" rules={[{ required: true }]}><Input /></Form.Item></Col>
          </Row>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input prefix={<MailOutlined />} /></Form.Item>
          <Form.Item name="phone" label="Телефон" rules={[{ required: true }]}><Input prefix={<PhoneOutlined />} placeholder="+79000000000" /></Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true, min: 8 }]}><Input.Password /></Form.Item>
          <Button type="primary" htmlType="submit" block size="large">Создать мастера</Button>
        </Form>
      </Modal>

      <Modal title="Редактировать мастера" open={masterEditVisible} onCancel={() => setMasterEditVisible(false)} footer={null} className="custom-modal">
        <Form form={masterEditForm} onFinish={handleEditMaster} layout="vertical">
          <Row gutter={16}>
            <Col span={12}><Form.Item name="lastName" label="Фамилия" rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="firstName" label="Имя" rules={[{ required: true }]}><Input /></Form.Item></Col>
          </Row>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
          <Form.Item name="phone" label="Телефон" rules={[{ required: true }]}><Input /></Form.Item>
          <Button type="primary" htmlType="submit" block>Сохранить</Button>
        </Form>
      </Modal>

    </div>
  );
};

export default ClientsPage;