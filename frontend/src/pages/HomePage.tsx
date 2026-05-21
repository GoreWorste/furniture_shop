import React, { useEffect, useState, useCallback } from 'react';
import { Button, Spin, Modal, Typography } from 'antd';
import {
  ArrowRightOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CheckOutlined,
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeControls from '../components/ThemeControls';
import ServiceDetailModal, { type ServiceItem } from '../components/ServiceDetailModal';
import SupportChat from '../components/SupportChat';
import axios from '../lib/axios';

const { Title, Paragraph, Text } = Typography;

const features = [
  { title: 'Мастера', desc: 'Опыт работы с любой мебелью' },
  { title: 'Гарантия', desc: 'До 12 месяцев на все работы' },
  { title: 'Сроки', desc: 'Ремонт от 1 до 3 дней' },
  { title: 'Цены', desc: 'Прозрачно, без скрытых платежей' },
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [categories, setCategories] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    axios
      .get('/catalog/categories')
      .then((r) => {
        const data = (r.data || []).map((c: ServiceItem) => ({
          ...c,
          basePrice: Number(c.basePrice),
        }));
        setCategories(data.length ? data : getDefaults());
      })
      .catch(() => setCategories(getDefaults()))
      .finally(() => setLoading(false));
  }, []);

  const getDefaults = (): ServiceItem[] => [
    { id: 1, name: 'Диван', basePrice: 5000, description: 'Ремонт и перетяжка диванов любой сложности.' },
    { id: 2, name: 'Кресло', basePrice: 3000, description: 'Ремонт кресел: обивка, каркас, наполнитель.' },
    { id: 3, name: 'Шкаф', basePrice: 4000, description: 'Ремонт шкафов и комодов, фурнитура и фасады.' },
    { id: 4, name: 'Стол', basePrice: 2500, description: 'Реставрация столов и столешниц.' },
    { id: 5, name: 'Кровать', basePrice: 6000, description: 'Ремонт кроватей и изголовий.' },
    { id: 6, name: 'Другое', basePrice: 3500, description: 'Любая другая мебель — оценка на месте.' },
  ];

  const goCabinet = useCallback(() => {
    if (!isAuthenticated) {
      Modal.confirm({
        className: 'app-confirm-modal',
        title: 'Вход в систему',
        content: 'Для создания заказа необходимо авторизоваться',
        okText: 'Войти',
        cancelText: 'Отмена',
        centered: true,
        onOk: () => navigate('/login'),
      });
      return;
    }
    const stored = JSON.parse(localStorage.getItem('user') || '{}');
    if (stored.role === 'CLIENT') navigate('/app/my-orders');
    else if (stored.role === 'MASTER') navigate('/app/orders');
    else navigate('/app/dashboard');
  }, [isAuthenticated, navigate]);

  const openService = (cat: ServiceItem) => {
    setSelectedService(cat);
    setModalOpen(true);
  };

  const closeService = () => {
    setModalOpen(false);
    window.setTimeout(() => setSelectedService(null), 320);
  };

  const handleOrderFromModal = () => {
    closeService();
    goCabinet();
  };

  const shortDesc = (text: string | null, max = 72) => {
    if (!text) return '';
    return text.length <= max ? text : `${text.slice(0, max).trim()}…`;
  };

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav__inner">
          <a href="/" className="landing-nav__brand anim-fade-in">
            <span className="sidebar-brand__mark">MS</span>
            <span className="sidebar-brand__name">МебельСервис</span>
          </a>
          <div className="landing-nav__actions anim-fade-in stagger-1">
            <ThemeControls />
            <Text className="hide-mobile"><PhoneOutlined /> 8 (800) 000-00-00</Text>
            {isAuthenticated ? (
              <Button type="primary" onClick={goCabinet}>Кабинет</Button>
            ) : (
              <>
                <Link to="/login"><Button type="text">Войти</Button></Link>
                <Link to="/register"><Button type="primary">Регистрация</Button></Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="landing-hero landing-hero--single">
        <div className="anim-fade-up landing-hero__content">
          <p className="landing-hero__label">Ремонт мебели · с 2015</p>
          <Title className="landing-hero__title">
            Вторая жизнь<br />вашей <em>мебели</em>
          </Title>
          <Paragraph className="landing-hero__desc">
            Реставрация и ремонт любой сложности. Выезд мастера, диагностика и работа в согласованные сроки.
          </Paragraph>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Button type="primary" size="large" icon={<ArrowRightOutlined />} onClick={goCabinet}>
              Создать заказ
            </Button>
            <Button size="large" onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}>
              Услуги
            </Button>
          </div>
          <div className="landing-stats anim-scale-in stagger-3">
            <div className="landing-stat"><div className="landing-stat__num">500+</div><div className="landing-stat__lbl">Заказов</div></div>
            <div className="landing-stat"><div className="landing-stat__num">50+</div><div className="landing-stat__lbl">Мастеров</div></div>
            <div className="landing-stat"><div className="landing-stat__num">4.9</div><div className="landing-stat__lbl">Рейтинг</div></div>
          </div>
        </div>
      </section>

      <section className="landing-section" style={{ paddingTop: 0 }}>
        <div className="features-grid">
          {features.map((f, i) => (
            <div key={f.title} className={`feature-item stagger-${i + 1}`} style={{ animationDelay: `${i * 100}ms` }}>
              <span className="feature-item__icon">—</span>
              <div className="feature-item__title">{f.title}</div>
              <div className="feature-item__desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="services" className="landing-section">
        <Title className="landing-section__title anim-fade-up">Услуги и цены</Title>
        <Paragraph type="secondary" className="anim-fade-in" style={{ textAlign: 'center', marginBottom: 24 }}>
          Нажмите на карточку, чтобы узнать подробности
        </Paragraph>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 48 }}><Spin size="large" /></div>
        ) : (
          <div className="services-grid">
            {categories.map((cat, i) => (
                <article
                  key={cat.id}
                  className="service-card service-card--clickable"
                  style={{ animationDelay: `${i * 80}ms` }}
                  role="button"
                  tabIndex={0}
                  onClick={() => openService(cat)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openService(cat);
                    }
                  }}
                >
                  <div className="service-card__body">
                    <div className="service-card__head">
                      <div className="service-card__name">{cat.name}</div>
                      <div className="service-card__meta">
                        <span className="service-card__price">
                          от {Number(cat.basePrice).toLocaleString('ru-RU')} ₽
                        </span>
                        <span className="service-card__hint">Подробнее</span>
                      </div>
                    </div>
                    <div className="service-card__desc">{shortDesc(cat.description)}</div>
                    <div className="service-card__tags">
                      <span><CheckOutlined /> Диагностика</span>
                      <span><CheckOutlined /> Гарантия 12 мес.</span>
                    </div>
                    <Button
                      type="primary"
                      block
                      onClick={(e) => {
                        e.stopPropagation();
                        goCabinet();
                      }}
                    >
                      Заказать
                    </Button>
                  </div>
                </article>
            ))}
          </div>
        )}
      </section>

      <ServiceDetailModal
        service={selectedService}
        open={modalOpen}
        onClose={closeService}
        onOrder={handleOrderFromModal}
      />

      <section className="landing-section">
        <Title className="landing-section__title anim-fade-up">Как это работает</Title>
        <div className="steps-grid">
          {[
            { n: '01', t: 'Заявка', d: 'Опишите проблему онлайн' },
            { n: '02', t: 'Мастер', d: 'Диагностика и смета' },
            { n: '03', t: 'Результат', d: 'Приёмка и оплата' },
          ].map((s, i) => (
            <div key={s.n} className="step-item" style={{ animationDelay: `${i * 120}ms` }}>
              <div className="step-item__num">{s.n}</div>
              <div className="feature-item__title">{s.t}</div>
              <div className="feature-item__desc">{s.d}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="landing-footer anim-fade-in">
        <div className="landing-footer__grid">
          <div>
            <div className="sidebar-brand__name" style={{ marginBottom: 12 }}>МебельСервис</div>
            <Text type="secondary">Ремонт мебели с 2015 года</Text>
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>Контакты</Text>
            <Text type="secondary"><PhoneOutlined /> 8 (800) 000-00-00</Text><br />
            <Text type="secondary"><MailOutlined /> info@furniture.ru</Text><br />
            <Text type="secondary"><EnvironmentOutlined /> Москва</Text>
          </div>
          <div>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>Режим</Text>
            <Text type="secondary">Пн–Пт 9:00–20:00</Text><br />
            <Text type="secondary">Сб 10:00–18:00</Text>
          </div>
        </div>
        <p className="landing-footer__copy">© 2024 МебельСервис</p>
      </footer>

      <SupportChat />
    </div>
  );
};

export default HomePage;
