import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Tag, Avatar, Typography } from 'antd';
import { UserOutlined, LockOutlined, HomeOutlined, SaveOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import axios from '../lib/axios';
import PageHeader from '../components/PageHeader';

const { Title } = Typography;

const ProfilePage: React.FC = () => {
  const { user, logout, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        address: user.address || '',
      });
    }
  }, [user, form]);

  const roleLabel = user?.role === 'ADMIN' ? 'Администратор' : user?.role === 'MASTER' ? 'Мастер' : 'Клиент';

  return (
    <div className="page page--centered">
      <PageHeader title="Личный кабинет" subtitle="Профиль и безопасность" />

      <div className="profile-grid">
        <Card className="panel anim-scale-in" bordered={false}>
          <div className="profile-header">
            <Avatar size={56} icon={<UserOutlined />} style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }} />
            <div>
              <Title level={4} style={{ margin: 0 }}>{user?.lastName} {user?.firstName}</Title>
              <Tag style={{ marginTop: 8 }}>{roleLabel}</Tag>
            </div>
          </div>

          <Title level={5} className="panel-section-title">Личные данные</Title>
          <Form
            form={form}
            layout="vertical"
            size="middle"
            onFinish={async (values) => {
              setLoading(true);
              try {
                await axios.patch(`/users/${user?.id}`, values);
                message.success('Профиль обновлен');
                updateUser(values);
              } catch (e: unknown) {
                const err = e as { response?: { data?: { message?: string } } };
                message.error(err.response?.data?.message || 'Ошибка');
              } finally {
                setLoading(false);
              }
            }}
          >
            <div className="form-grid form-grid--2">
              <Form.Item className="form-grid__span-2" label="Email">
                <Input value={user?.email} disabled />
              </Form.Item>
              <Form.Item className="form-grid__span-2" label="Телефон">
                <Input value={user?.phone} disabled />
              </Form.Item>
              <Form.Item name="lastName" label="Фамилия" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item name="firstName" label="Имя" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
              <Form.Item className="form-grid__span-2" name="address" label="Адрес по умолчанию">
                <Input prefix={<HomeOutlined />} />
              </Form.Item>
              <Form.Item className="form-grid__span-2">
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />} block>
                  Сохранить
                </Button>
              </Form.Item>
            </div>
          </Form>
        </Card>

        <Card className="panel anim-scale-in stagger-1" bordered={false}>
          <Title level={5} className="panel-section-title">Смена пароля</Title>
          <Form
            form={passwordForm}
            layout="vertical"
            size="middle"
            onFinish={async (values) => {
              setPasswordLoading(true);
              try {
                await axios.post(`/users/${user?.id}/change-password`, {
                  oldPassword: values.oldPassword,
                  newPassword: values.newPassword,
                });
                message.success('Пароль изменен');
                passwordForm.resetFields();
              } catch (e: unknown) {
                const err = e as { response?: { data?: { message?: string } } };
                message.error(err.response?.data?.message || 'Ошибка');
              } finally {
                setPasswordLoading(false);
              }
            }}
          >
            <Form.Item name="oldPassword" label="Старый пароль" rules={[{ required: true }]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
            <Form.Item name="newPassword" label="Новый пароль" rules={[
              { required: true, min: 8 },
              { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Буквы и цифры' },
            ]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
            <Form.Item name="confirmPassword" label="Подтверждение" dependencies={['newPassword']} rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, v) {
                  return !v || getFieldValue('newPassword') === v ? Promise.resolve() : Promise.reject('Не совпадают');
                },
              }),
            ]}>
              <Input.Password prefix={<LockOutlined />} />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={passwordLoading} block>
              Сменить пароль
            </Button>
          </Form>

          <Button onClick={logout} block danger style={{ marginTop: 16 }}>
            Выйти
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
