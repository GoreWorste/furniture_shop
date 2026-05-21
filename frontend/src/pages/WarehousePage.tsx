import React, { useState, useEffect, useCallback } from 'react';
import { 
  Table, Button, Card, Space, Modal, Form, Input, InputNumber, 
  message, Alert, Tag, Statistic, Row, Col, Typography, Tooltip, Progress 
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { 
  PlusOutlined, ExportOutlined, WarningOutlined, InboxOutlined, 
  DatabaseOutlined, SearchOutlined, EditOutlined, DeleteOutlined, RiseOutlined
} from '@ant-design/icons';
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';

const { Text } = Typography;

interface MaterialType {
  id: number;
  name: string;
  article: string;
  unit: string;
  quantity: number;
  purchasePrice: number;
  minStock: number;
}

const WarehousePage: React.FC = () => {
  const [materials, setMaterials] = useState<MaterialType[]>([]);
  const [lowStock, setLowStock] = useState<MaterialType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editVisible, setEditVisible] = useState<boolean>(false);
  const [addStockVisible, setAddStockVisible] = useState<boolean>(false);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialType | null>(null);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/materials');
      setMaterials(res.data || []);
    } catch (error) {
      message.error('Ошибка загрузки материалов');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLowStock = useCallback(async () => {
    try {
      const res = await axios.get('/materials/low-stock');
      setLowStock(res.data || []);
    } catch (error) {
      console.error('Error fetching low stock');
    }
  }, []);

  useEffect(() => {
    fetchMaterials();
    fetchLowStock();
  }, [fetchMaterials, fetchLowStock]);

  const handleCreate = async (values: MaterialType): Promise<void> => {
    try {
      await axios.post('/materials', values);
      message.success('Материал успешно добавлен');
      setModalVisible(false);
      form.resetFields();
      fetchMaterials();
      fetchLowStock();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Ошибка добавления материала');
    }
  };

  const handleEdit = async (values: Partial<MaterialType>): Promise<void> => {
    if (!selectedMaterial) return;
    try {
      await axios.patch(`/materials/${selectedMaterial.id}`, values);
      message.success('Материал обновлен');
      setEditVisible(false);
      fetchMaterials();
      fetchLowStock();
    } catch (error) {
      message.error('Ошибка обновления материала');
    }
  };

  const handleDelete = async (id: number): Promise<void> => {
    try {
      await axios.delete(`/materials/${id}`);
      message.success('Материал удален');
      fetchMaterials();
      fetchLowStock();
    } catch (error) {
      message.error('Ошибка удаления материала');
    }
  };

  const handleAddStock = async (values: { quantity: number }): Promise<void> => {
    if (!selectedMaterial) return;
    try {
      await axios.post(`/materials/${selectedMaterial.id}/add-stock`, values);
      message.success('Остаток пополнен');
      setAddStockVisible(false);
      fetchMaterials();
      fetchLowStock();
    } catch (error) {
      message.error('Ошибка пополнения остатка');
    }
  };

  const handleExport = async (): Promise<void> => {
    try {
      const res = await axios.get('/reports/export-materials', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'materials.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      message.success('Отчет экспортирован');
    } catch (error) {
      message.error('Ошибка экспорта');
    }
  };

  const filtered = materials.filter(m => 
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.article?.toLowerCase().includes(search.toLowerCase())
  );

  const totalValue = materials.reduce((sum, m) => sum + (m.quantity * m.purchasePrice), 0);
  const totalItems = materials.length;
  const outOfStockCount = materials.filter(m => m.quantity === 0).length;
  const lowStockCount = lowStock.length;

  const columns: ColumnsType<MaterialType> = [
    {
      title: 'Наименование',
      dataIndex: 'name',
      render: (text: string, record: MaterialType) => (
        <div>
          <Text strong>{text}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>Арт. {record.article}</Text>
        </div>
      ),
    },
    { 
      title: 'Ед.', 
      dataIndex: 'unit', 
      width: 70, 
      align: 'center' as const, 
      render: (text: string) => <Tag>{text}</Tag> 
    },
    {
      title: 'Остаток',
      dataIndex: 'quantity',
      width: 130,
      sorter: (a: MaterialType, b: MaterialType) => a.quantity - b.quantity,
      render: (v: number, record: MaterialType) => {
        const isLow = v <= record.minStock;
        const percent = record.minStock > 0 ? Math.min(100, Math.round((v / record.minStock) * 100)) : v > 0 ? 100 : 0;
        
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Text 
                strong 
                style={{ 
                  color: v === 0 ? '#ef4444' : isLow ? '#f59e0b' : '#10b981', 
                  fontSize: 16 
                }}
              >
                {v}
              </Text>
              {isLow && v > 0 && <WarningOutlined style={{ color: '#f59e0b' }} />}
            </div>
            <Progress 
              percent={percent} 
              size="small" 
              strokeColor={v === 0 ? '#ef4444' : isLow ? '#f59e0b' : '#10b981'}
              trailColor="#f0f0f0"
              showInfo={false}
              style={{ marginTop: 4 }}
            />
          </div>
        );
      },
    },
    { 
      title: 'Цена закупки', 
      dataIndex: 'purchasePrice', 
      width: 120, 
      align: 'right' as const, 
      render: (v: number) => <Text>{v.toLocaleString()} ₽</Text> 
    },
    { 
      title: 'Сумма на складе', 
      key: 'totalValue', 
      width: 140, 
      align: 'right' as const, 
      render: (_: unknown, record: MaterialType) => (
        <Text strong>{(record.quantity * record.purchasePrice).toLocaleString()} ₽</Text>
      ) 
    },
    { 
      title: 'Мин. запас', 
      dataIndex: 'minStock', 
      width: 100, 
      align: 'center' as const, 
      render: (v: number) => <Tag>{v}</Tag> 
    },
    ...(isAdmin ? [{
      title: 'Действия',
      key: 'actions',
      width: 200,
      render: (_: unknown, record: MaterialType) => (
        <Space size="small">
          <Tooltip title="Пополнить остаток">
            <Button 
              size="small" 
              icon={<InboxOutlined />} 
              onClick={() => { setSelectedMaterial(record); setAddStockVisible(true); }}
            >
              Приход
            </Button>
          </Tooltip>
          <Tooltip title="Редактировать">
            <Button 
              size="small" 
              icon={<EditOutlined />} 
              onClick={() => { setSelectedMaterial(record); editForm.setFieldsValue(record); setEditVisible(true); }} 
            />
          </Tooltip>
          <Tooltip title="Удалить">
            <Button 
              size="small" 
              danger 
              icon={<DeleteOutlined />} 
              onClick={() => handleDelete(record.id)} 
            />
          </Tooltip>
        </Space>
      ),
    }] : []),
  ];

  return (
    <div className="page page--wide">
      <PageHeader title={<><DatabaseOutlined /> Склад</>} subtitle="Управление материалами" />

      <div className="stat-grid">
        <div className="stat-card"><Statistic title="Позиций" value={totalItems} prefix={<DatabaseOutlined />} /></div>
        <div className="stat-card"><Statistic title="Стоимость" value={totalValue} suffix="₽" precision={0} prefix={<RiseOutlined />} /></div>
        <div className="stat-card"><Statistic title="Низкий остаток" value={lowStockCount} prefix={<WarningOutlined />} /></div>
        <div className="stat-card"><Statistic title="Нет в наличии" value={outOfStockCount} /></div>
      </div>

      {lowStock.length > 0 && (
        <Alert
          message={<Space><WarningOutlined /><Text strong>Внимание! Обнаружены материалы с низким остатком</Text></Space>}
          description={
            <div className="low-stock-list">
              {lowStock.map((m: MaterialType) => (
                <div key={m.id} className="low-stock-item">
                  <Text>{m.name}</Text>
                  <Space size="large">
                    <Text type="secondary">Остаток: {m.quantity}</Text>
                    <Text type="secondary">Мин: {m.minStock}</Text>
                    <Tag color="warning">Пополнить</Tag>
                  </Space>
                </div>
              ))}
            </div>
          }
          type="warning"
          showIcon={false}
        />
      )}

      <Card className="panel" bordered={false}>
        <Space style={{ marginBottom: 16 }} wrap>
          <Input prefix={<SearchOutlined />} placeholder="Поиск по названию или артикулу..."
            style={{ width: 300 }} value={search} onChange={e => setSearch(e.target.value)} allowClear />
          {isAdmin && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
              Добавить материал
            </Button>
          )}
          <Button icon={<ExportOutlined />} onClick={handleExport}>Экспорт</Button>
        </Space>

        <Table columns={columns} dataSource={filtered} rowKey="id" loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total, range) => `${range[0]}-${range[1]} из ${total} материалов` }} />
      </Card>

      <Modal title={<Space><PlusOutlined style={{ color: '#6366f1' }} /><span>Новый материал</span></Space>}
        open={modalVisible} onCancel={() => setModalVisible(false)} footer={null} className="custom-modal">
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="name" label="Наименование" rules={[{ required: true }]}><Input placeholder="Название материала" /></Form.Item>
          <Form.Item name="article" label="Артикул" rules={[{ required: true }]}><Input placeholder="Артикул" /></Form.Item>
          <Form.Item name="unit" label="Ед. измерения" rules={[{ required: true }]}><Input placeholder="шт, м, кг" /></Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="quantity" label="Количество" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="purchasePrice" label="Цена закупки" rules={[{ required: true }]}>
                <InputNumber min={0} precision={2} style={{ width: '100%' }} placeholder="0.00" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="minStock" label="Минимальный остаток">
            <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large">Добавить материал</Button>
        </Form>
      </Modal>

      <Modal title={<Space><EditOutlined style={{ color: '#f59e0b' }} /><span>Редактировать материал</span></Space>}
        open={editVisible} onCancel={() => setEditVisible(false)} footer={null} className="custom-modal">
        <Form form={editForm} onFinish={handleEdit} layout="vertical">
          <Form.Item name="name" label="Наименование" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="article" label="Артикул" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="unit" label="Ед. измерения" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="purchasePrice" label="Цена закупки" rules={[{ required: true }]}>
            <InputNumber min={0} precision={2} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="minStock" label="Минимальный остаток">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>Сохранить изменения</Button>
        </Form>
      </Modal>

      <Modal title={<Space><InboxOutlined style={{ color: '#10b981' }} /><span>Приход материала</span></Space>}
        open={addStockVisible} onCancel={() => setAddStockVisible(false)} footer={null} className="custom-modal">
        <Form onFinish={handleAddStock} layout="vertical">
          <Form.Item label="Материал">
            <Input value={selectedMaterial?.name || ''} disabled />
          </Form.Item>
          <Form.Item label="Текущий остаток">
            <Input 
              value={selectedMaterial?.quantity || 0} 
              disabled 
              style={{ 
                color: selectedMaterial && selectedMaterial.quantity <= selectedMaterial.minStock ? '#f59e0b' : '#10b981',
                fontWeight: 600
              }}
            />
          </Form.Item>
          <Form.Item name="quantity" label="Добавить" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%' }} placeholder="Количество" size="large" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" icon={<InboxOutlined />}>
            Пополнить остаток
          </Button>
        </Form>
      </Modal>

    </div>
  );
};

export default WarehousePage;