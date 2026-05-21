import React, { useState } from 'react';
import { Form, Input, Button, Card, message, Typography } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeControls from '../components/ThemeControls';

const { Title, Text } = Typography;

const RegisterPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form] = Form.useForm();

  const onFinish = async (values: Record<string, string>) => {
    setLoading(true);
    try {
      let phone = values.phone;
      if (!phone.startsWith('+7')) {
        phone = phone.startsWith('8') ? '+7' + phone.substring(1) : '+7' + phone;
      }
      await register({
        email: values.email,
        phone,
        firstName: values.firstName,
        lastName: values.lastName,
        password: values.password,
        address: values.address || '',
      });
      message.success('Регистрация успешна');
      navigate('/app/profile');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      message.error(err.response?.data?.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__controls">
        <ThemeControls />
      </div>
      <Card className="auth-card auth-card--register" bordered={false}>
        <div className="auth-header auth-header--compact anim-fade-up">
          <p className="auth-logo">МебельСервис</p>
          <Title level={4} className="auth-title">Регистрация</Title>
          <Text type="secondary" className="auth-subtitle">Аккаунт клиента</Text>
        </div>

        <Form
          form={form}
          onFinish={onFinish}
          size="middle"
          layout="vertical"
          requiredMark={false}
          className="auth-form auth-form--compact anim-fade-up stagger-2"
        >
          <div className="auth-form__grid">
            <Form.Item name="lastName" label="Фамилия" rules={[{ required: true, message: 'Укажите фамилию' }]}>
              <Input prefix={<UserOutlined />} placeholder="Иванов" />
            </Form.Item>
            <Form.Item name="firstName" label="Имя" rules={[{ required: true, message: 'Укажите имя' }]}>
              <Input prefix={<UserOutlined />} placeholder="Иван" />
            </Form.Item>

            <Form.Item
              className="auth-form__span-2"
              name="email"
              label="Email"
              rules={[{ required: true, type: 'email', message: 'Некорректный email' }]}
            >
              <Input prefix={<MailOutlined />} placeholder="email@example.com" />
            </Form.Item>
            <Form.Item
              className="auth-form__span-2"
              name="phone"
              label="Телефон"
              rules={[{ required: true, pattern: /^(\+7|8)\d{10}$/, message: 'Формат: +79000000000' }]}
            >
              <Input prefix={<PhoneOutlined />} placeholder="+79000000000" />
            </Form.Item>

            <Form.Item
              name="password"
              label="Пароль"
              rules={[
                { required: true, min: 8, message: 'Минимум 8 символов' },
                { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Буквы и цифры' },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Пароль" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="Повтор"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Подтвердите пароль' },
                ({ getFieldValue }) => ({
                  validator(_, v) {
                    return !v || getFieldValue('password') === v
                      ? Promise.resolve()
                      : Promise.reject('Пароли не совпадают');
                  },
                }),
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Ещё раз" />
            </Form.Item>

            <Form.Item className="auth-form__span-2" name="address" label="Адрес">
              <Input prefix={<HomeOutlined />} placeholder="Необязательно" />
            </Form.Item>
          </div>

          <Button type="primary" htmlType="submit" loading={loading} block>
            Зарегистрироваться
          </Button>

          <div className="auth-form__footer">
            <Link to="/login">Уже есть аккаунт</Link>
            <Link to="/"><ArrowLeftOutlined /> На главную</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default RegisterPage;
