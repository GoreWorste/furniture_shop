import React, { useState } from 'react';
import { Form, Input, Button, Card, message, Typography } from 'antd';
import { LockOutlined, MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeControls from '../components/ThemeControls';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const onFinish = async (values: { login: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.login, values.password);
      message.success('Вход выполнен');
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      if (stored.role === 'ADMIN') navigate('/app/dashboard');
      else if (stored.role === 'MASTER') navigate('/app/orders');
      else navigate('/app/profile');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__controls">
        <ThemeControls />
      </div>
      <Card className="auth-card auth-card--login" bordered={false}>
        <div className="auth-header auth-header--compact anim-fade-up">
          <p className="auth-logo">МебельСервис</p>
          <Title level={4} className="auth-title">Вход</Title>
          <Text type="secondary" className="auth-subtitle">Email или телефон</Text>
        </div>
        <Form
          onFinish={onFinish}
          size="middle"
          layout="vertical"
          requiredMark={false}
          className="auth-form auth-form--compact anim-fade-up stagger-2"
        >
          <Form.Item name="login" label="Логин" rules={[{ required: true, message: 'Введите email или телефон' }]}>
            <Input prefix={<MailOutlined />} placeholder="Email или телефон" />
          </Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true, message: 'Введите пароль' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Пароль" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Войти
          </Button>
          <div className="auth-form__footer">
            <Link to="/register">Регистрация</Link>
            <Link to="/"><ArrowLeftOutlined /> На главную</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
