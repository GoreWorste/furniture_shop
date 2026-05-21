import React, { useEffect, useState, useCallback } from 'react';
import {
  Table, Card, Tag, Button, Modal, Form, Input, DatePicker, Space,
  Descriptions, Select, Checkbox, Statistic, Typography, Rate, message, Alert
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  PlusOutlined, EyeOutlined, EditOutlined, DollarOutlined,
  HomeOutlined, CarOutlined, StopOutlined, StarOutlined, ShoppingOutlined, CreditCardOutlined, SafetyOutlined
} from '@ant-design/icons';
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import dayjs from 'dayjs';

const { Text } = Typography;
const { TextArea } = Input;

interface OrderType {
  id: number;
  furnitureType: string;
  defectDesc: string;
  pickupAddress: string;
  deliveryAddress: string;
  selfDelivery: boolean;
  repairPrice: number;
  totalCost: number;
  isPaid: boolean;
  createdAt: string;
  desiredDate: string | null;
  status: { code: string; name: string };
  master: { lastName: string; firstName: string } | null;
  category: { id: number; name: string; basePrice: number } | null;
  photos: Array<{ id: number; path: string }>;
  statusHistory: Array<{ id: number; status: { name: string }; changedAt: string; user: { lastName: string; firstName: string } | null }>;
  review: { id: number; rating: number; comment: string } | null;
}

const MyOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [payVisible, setPayVisible] = useState(false);
  const [cancelVisible, setCancelVisible] = useState(false);
  const [reviewVisible, setReviewVisible] = useState(false);
  const [payProcessing, setPayProcessing] = useState(false);
  const [selected, setSelected] = useState<OrderType | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [cancelForm] = Form.useForm();
  const [reviewForm] = Form.useForm();
  const { user } = useAuth();

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await axios.get(`/orders?clientId=${user.id}`);
      setOrders(res.data || []);
    } catch {
      message.error('Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const r = await axios.get('/catalog/categories');
        if (r.data?.length) {
          setCategories(r.data);
          return;
        }
      } catch {
        /* публичный каталог недоступен */
      }
      try {
        const r = await axios.get('/orders/categories');
        if (r.data?.length) setCategories(r.data);
      } catch {
        message.warning('Не удалось загрузить категории. Обновите страницу.');
      }
    };
    loadCategories();
  }, []);

  const handleCreate = async (values: any) => {
    try {
      const cat = categories.find(c => c.id === values.categoryId);
      await axios.post('/orders', {
        clientId: user?.id,
        furnitureType: values.furnitureType,
        defectDesc: values.defectDesc,
        categoryId: values.categoryId || null,
        repairPrice: cat?.basePrice || 0,
        pickupAddress: values.pickupAddress || user?.address,
        deliveryAddress: values.selfDelivery ? values.pickupAddress : values.deliveryAddress,
        selfDelivery: values.selfDelivery || false,
        desiredDate: values.desiredDate?.format('YYYY-MM-DD'),
      });
      message.success('Заявка создана!');
      setCreateVisible(false);
      form.resetFields();
      fetchOrders();
    } catch (e: any) {
      message.error(e.response?.data?.message || 'Ошибка');
    }
  };

  const handleEdit = async (values: any) => {
    if (!selected) return;
    try {
      await axios.patch(`/orders/${selected.id}`, values);
      message.success('Обновлено');
      setEditVisible(false);
      fetchOrders();
    } catch (e: any) {
      message.error(e.response?.data?.message || 'Ошибка');
    }
  };

  const handleCancel = async () => {
    if (!selected) return;
    try {
      await axios.patch(`/orders/${selected.id}/cancel`);
      message.success('Заказ отменен');
      setCancelVisible(false);
      cancelForm.resetFields();
      fetchOrders();
    } catch (e: any) {
      message.error(e.response?.data?.message || 'Ошибка отмены заказа');
    }
  };

  const handlePay = async () => {
    if (!selected) return;
    setPayProcessing(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      const { data } = await axios.post<{ success: boolean; alreadyPaid?: boolean }>(
        `/payments/orders/${selected.id}/pay`,
      );
      if (data.alreadyPaid) {
        message.info('Заказ уже был оплачен');
      } else {
        message.success('Оплата прошла успешно!');
      }
      setPayVisible(false);
      fetchOrders();
    } catch (e: any) {
      message.error(e.response?.data?.message || 'Ошибка оплаты');
    } finally {
      setPayProcessing(false);
    }
  };

  const handleReview = async (values: { rating: number; comment: string }) => {
    if (!selected) return;
    try {
      await axios.post(`/orders/${selected.id}/review`, values);
      message.success('Отзыв сохранен!');
      setReviewVisible(false);
      reviewForm.resetFields();
      fetchOrders();
    } catch (e: any) {
      message.error(e.response?.data?.message || 'Ошибка сохранения отзыва');
    }
  };

  const totalSum = orders.reduce((s, o) => s + (Number(o.totalCost) || 0), 0);

  const columns: ColumnsType<OrderType> = [
    { title: 'ID', dataIndex: 'id', width: 60, render: (id: number) => <Text strong>#{id}</Text> },
    { title: 'Тип', dataIndex: 'furnitureType' },
    { title: 'Категория', key: 'cat', render: (_: any, r: OrderType) => <Tag color="purple">{r.category?.name || '—'}</Tag> },
    { title: 'Статус', width: 120, render: (_: any, r: OrderType) => {
      const c: Record<string, string> = { NEW: 'blue', PENDING: 'gold', IN_PROGRESS: 'orange', COMPLETED: 'green', CANCELLED: 'red' };
      return <Tag color={c[r.status?.code] || 'default'}>{r.status?.name}</Tag>;
    }},
    { title: 'Сумма', dataIndex: 'totalCost', render: (v: number) => <Text strong>{Number(v).toLocaleString()} ₽</Text> },
    { title: 'Оплата', key: 'pay', width: 90, render: (_: any, r: OrderType) => r.isPaid ? <Tag color="green">Да</Tag> : <Tag color="red">Нет</Tag> },
    { title: 'Дата', dataIndex: 'createdAt', render: (d: string) => dayjs(d).format('DD.MM.YY') },
    {
      title: 'Действия', width: 280,
      render: (_: any, r: OrderType) => (
        <Space wrap>
          <Button size="small" icon={<EyeOutlined />} onClick={async () => {
            try { const res = await axios.get(`/orders/${r.id}`); setSelected(res.data); setDetailVisible(true); } catch {}
          }}>Детали</Button>
          {(r.status?.code === 'NEW' || r.status?.code === 'PENDING') && (
            <>
              <Button size="small" icon={<EditOutlined />} onClick={() => { setSelected(r); editForm.setFieldsValue(r); setEditVisible(true); }}>Изменить</Button>
              <Button size="small" danger icon={<StopOutlined />} onClick={() => { setSelected(r); setCancelVisible(true); }}>Отменить</Button>
            </>
          )}
          {r.status?.code === 'COMPLETED' && !r.isPaid && (
            <Button size="small" type="primary" icon={<DollarOutlined />} onClick={() => { setSelected(r); setPayVisible(true); }}>Оплатить</Button>
          )}
          {(r.status?.code === 'COMPLETED' || r.status?.code === 'CANCELLED') && (
            <Button size="small" icon={<StarOutlined />} style={{ color: '#f59e0b', borderColor: '#f59e0b' }}
              onClick={() => { setSelected(r); if (!r.review) reviewForm.resetFields(); setReviewVisible(true); }}>
              {r.review ? `${r.review.rating}/5` : 'Отзыв'}
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="page page--wide">
      <PageHeader
        title={<><ShoppingOutlined /> Мои заказы</>}
        subtitle="Управление заявками на ремонт"
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => { form.setFieldsValue({ pickupAddress: user?.address || '' }); setCreateVisible(true); }}>Создать заявку</Button>}
      />

      <div className="stat-grid">
        <div className="stat-card stagger-1"><Statistic title="Всего" value={orders.length} /></div>
        <div className="stat-card stagger-2"><Statistic title="Активных" value={orders.filter(o => ['NEW','PENDING','IN_PROGRESS'].includes(o.status?.code)).length} /></div>
        <div className="stat-card stagger-3"><Statistic title="Выполнено" value={orders.filter(o => o.status?.code === 'COMPLETED').length} /></div>
        <div className="stat-card stagger-4"><Statistic title="Сумма" value={totalSum} suffix="₽" precision={0} /></div>
      </div>

      <Card className="panel" variant="borderless">
        <div className="table-scroll-hint">
          <Table columns={columns} dataSource={orders} rowKey="id" loading={loading} scroll={{ x: 900 }} pagination={{ pageSize: 10, responsive: true }} />
        </div>
      </Card>

      <Modal title="Новая заявка" open={createVisible} onCancel={() => setCreateVisible(false)} footer={null} width={600}>
        <Form form={form} onFinish={handleCreate} layout="vertical" initialValues={{ selfDelivery: false }}>
          <Form.Item name="categoryId" label="Категория" rules={[{ required: true }]}>
            <Select onChange={(v) => { const c = categories.find(x => x.id === v); if(c) form.setFieldsValue({ furnitureType: c.name }); }}>
              {categories.map(c => <Select.Option key={c.id} value={c.id}>{c.name} — от {Number(c.basePrice).toLocaleString()} ₽</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="furnitureType" label="Тип мебели" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="defectDesc" label="Описание" rules={[{ required: true }]}><TextArea rows={4} /></Form.Item>
          <Form.Item name="pickupAddress" label="Адрес забора" rules={[{ required: true }]}><Input prefix={<HomeOutlined />} /></Form.Item>
          <Form.Item name="selfDelivery" valuePropName="checked"><Checkbox>Самовывоз</Checkbox></Form.Item>
          <Form.Item noStyle shouldUpdate={(p, c) => p.selfDelivery !== c.selfDelivery}>
            {({ getFieldValue }) => !getFieldValue('selfDelivery') && (
              <Form.Item name="deliveryAddress" label="Адрес доставки"><Input prefix={<CarOutlined />} /></Form.Item>
            )}
          </Form.Item>
          <Form.Item name="desiredDate" label="Желаемая дата"><DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" /></Form.Item>
          <Button type="primary" htmlType="submit" block size="large">Отправить</Button>
        </Form>
      </Modal>

      <Modal title={`Заказ #${selected?.id || ''}`} open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={700}>
        {selected && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Тип">{selected.furnitureType}</Descriptions.Item>
            <Descriptions.Item label="Статус"><Tag color={selected.status?.code === 'COMPLETED' ? 'green' : 'blue'}>{selected.status?.name}</Tag></Descriptions.Item>
            <Descriptions.Item label="Мастер">{selected.master ? `${selected.master.lastName} ${selected.master.firstName}` : 'Не назначен'}</Descriptions.Item>
            <Descriptions.Item label="Сумма">{Number(selected.totalCost).toLocaleString()} ₽</Descriptions.Item>
            <Descriptions.Item label="Оплата">{selected.isPaid ? '✅ Да' : '❌ Нет'}</Descriptions.Item>
            <Descriptions.Item label="Описание">{selected.defectDesc}</Descriptions.Item>
            <Descriptions.Item label="Дата">{dayjs(selected.createdAt).format('DD.MM.YYYY HH:mm')}</Descriptions.Item>
            {selected.review && (
              <Descriptions.Item label="Отзыв">
                <Rate disabled value={selected.review.rating} /> {selected.review.comment}
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>

      <Modal title="Изменить" open={editVisible} onCancel={() => setEditVisible(false)} footer={null}>
        <Form form={editForm} onFinish={handleEdit} layout="vertical">
          <Form.Item name="furnitureType" label="Тип" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="defectDesc" label="Описание" rules={[{ required: true }]}><TextArea rows={3} /></Form.Item>
          <Form.Item name="pickupAddress" label="Адрес"><Input /></Form.Item>
          <Form.Item name="deliveryAddress" label="Доставка"><Input /></Form.Item>
          <Button type="primary" htmlType="submit" block>Сохранить</Button>
        </Form>
      </Modal>

      <Modal title="Отменить заказ" open={cancelVisible} onCancel={() => setCancelVisible(false)}
        onOk={handleCancel} okText="Отменить заказ" cancelText="Назад" okButtonProps={{ danger: true }}>
        <p>Вы уверены, что хотите отменить заказ #{selected?.id}?</p>
        <Form form={cancelForm} layout="vertical">
          <Form.Item name="reason" label="Причина (необязательно)"><TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>

      <Modal
        title={<Space><CreditCardOutlined /> Оплата заказа #{selected?.id}</Space>}
        open={payVisible}
        onCancel={() => setPayVisible(false)}
        footer={null}
        width={480}
        className="payment-modal"
      >
        <div className="payment-header">
          <SafetyOutlined style={{ fontSize: 28, color: '#10b981' }} />
          <div>
            <Text strong>Демо-оплата</Text>
            <div><Text type="secondary">Имитация платёжного шлюза</Text></div>
          </div>
        </div>
        <div className="payment-amount" style={{ textAlign: 'center', marginBottom: 24, padding: 20, border: '1px solid var(--border)' }}>
          <Text type="secondary">К оплате</Text>
          <div className="payment-sum">{Number(selected?.totalCost).toLocaleString()} ₽</div>
        </div>
        <Alert
          type="warning"
          showIcon
          message="Демонстрационный режим: деньги не списываются, заказ будет отмечен как оплаченный на сервере."
          style={{ marginBottom: 16 }}
        />
        <Button
          type="primary"
          block
          size="large"
          loading={payProcessing}
          icon={<CreditCardOutlined />}
          onClick={handlePay}
        >
          {payProcessing ? 'Обработка…' : `Оплатить ${Number(selected?.totalCost).toLocaleString()} ₽`}
        </Button>
      </Modal>

      <Modal title={selected?.review ? 'Ваш отзыв' : 'Оставить отзыв'} open={reviewVisible} onCancel={() => setReviewVisible(false)} footer={null}>
        {selected?.review ? (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Rate disabled value={selected.review.rating} />
            <Text>{selected.review.comment}</Text>
            <Button block onClick={() => setReviewVisible(false)}>Закрыть</Button>
          </Space>
        ) : (
          <Form form={reviewForm} onFinish={handleReview} layout="vertical">
            <Form.Item name="rating" label="Оценка" rules={[{ required: true, message: 'Поставьте оценку' }]}>
              <Rate />
            </Form.Item>
            <Form.Item name="comment" label="Комментарий" rules={[{ required: true, message: 'Напишите отзыв' }]}>
              <TextArea rows={4} />
            </Form.Item>
            <Button type="primary" htmlType="submit" block>Отправить</Button>
          </Form>
        )}
      </Modal>

    </div>
  );
};

export default MyOrdersPage;
