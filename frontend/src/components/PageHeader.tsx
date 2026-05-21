import React from 'react';
import { Typography } from 'antd';

const { Title, Text } = Typography;

interface PageHeaderProps {
  title: React.ReactNode;
  subtitle?: string;
  extra?: React.ReactNode;
  delay?: number;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, extra, delay = 0 }) => (
  <header
    className="page-header anim-fade-up"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="page-header__text">
      <Title level={3} className="page-title">{title}</Title>
      {subtitle && <Text className="page-subtitle">{subtitle}</Text>}
    </div>
    {extra && <div className="page-header__extra">{extra}</div>}
  </header>
);

export default PageHeader;
