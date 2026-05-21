import React from 'react';
import { Button, Tooltip, Space } from 'antd';
import { MoonOutlined, SunOutlined, EyeOutlined } from '@ant-design/icons';
import { useTheme } from '../context/ThemeContext';

interface ThemeControlsProps {
  compact?: boolean;
}

const ThemeControls: React.FC<ThemeControlsProps> = ({ compact = false }) => {
  const { accessible, toggleTheme, toggleAccessible, isDark } = useTheme();

  return (
    <Space size={4} className="theme-controls">
      <Tooltip title={isDark ? 'Светлая тема' : 'Тёмная тема'}>
        <Button
          type="text"
          className="theme-toggle-btn"
          icon={isDark ? <SunOutlined /> : <MoonOutlined />}
          onClick={toggleTheme}
          aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
        />
      </Tooltip>
      <Tooltip title={accessible ? 'Обычный режим' : 'Режим для слабовидящих'}>
        <Button
          type={accessible ? 'primary' : 'text'}
          className={`theme-toggle-btn ${accessible ? 'theme-toggle-btn--active' : ''}`}
          icon={<EyeOutlined />}
          onClick={toggleAccessible}
          aria-label={accessible ? 'Отключить режим для слабовидящих' : 'Включить режим для слабовидящих'}
          aria-pressed={accessible}
        >
          {!compact && <span className="hide-mobile theme-toggle-label">Слабовидящим</span>}
        </Button>
      </Tooltip>
    </Space>
  );
};

export default ThemeControls;
