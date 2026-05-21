import React, { useEffect, useCallback } from 'react';
import { Button, Typography } from 'antd';
import { CloseOutlined, CheckOutlined } from '@ant-design/icons';

const { Paragraph, Text } = Typography;

export interface ServiceItem {
  id: number;
  name: string;
  basePrice: number;
  description: string | null;
}

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  open: boolean;
  onClose: () => void;
  onOrder: () => void;
}

const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  open,
  onClose,
  onOrder,
}) => {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, handleKey]);

  if (!open || !service) return null;

  return (
    <div
      className="service-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={onClose}
    >
      <div className="service-modal__backdrop" aria-hidden />
      <div className="service-modal__panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="service-modal__close" onClick={onClose} aria-label="Закрыть">
          <CloseOutlined />
        </button>
        <div className="service-modal__body">
          <Text className="service-modal__price">
            от {Number(service.basePrice).toLocaleString('ru-RU')} ₽
          </Text>
          <h2 id="service-modal-title" className="service-modal__title">
            {service.name}
          </h2>
          <Paragraph className="service-modal__desc">
            {service.description || 'Подробное описание уточняется при осмотре мебели мастером.'}
          </Paragraph>
          <ul className="service-modal__features">
            <li><CheckOutlined /> Бесплатная диагностика</li>
            <li><CheckOutlined /> Гарантия 12 месяцев</li>
            <li><CheckOutlined /> Выезд мастера в день заявки</li>
          </ul>
          <Button type="primary" size="large" block onClick={onOrder}>
            Заказать ремонт
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailModal;
