import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Input, Spin, Typography } from 'antd';
import {
  CloseOutlined,
  MessageOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { renderChatMessage } from '../utils/renderChatMessage';

const { Text } = Typography;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const welcomeMessage = (isAuthenticated: boolean): ChatMessage => ({
  role: 'assistant',
  content: isAuthenticated
    ? 'Здравствуйте! Цены указаны в рублях (₽). Чтобы оформить ремонт — [Создать заказ](/app/my-orders).'
    : 'Здравствуйте! Все цены в рублях (₽). Чтобы оформить заказ — [Войти](/login) или [Регистрация](/register), затем «Создать заявку» в личном кабинете.',
});

const SupportChat: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    welcomeMessage(isAuthenticated),
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([welcomeMessage(isAuthenticated)]);
  }, [isAuthenticated]);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [open, messages, loading]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const welcome = welcomeMessage(isAuthenticated);
    const userMsg: ChatMessage = { role: 'user', content: text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const apiMessages = nextMessages.filter(
        (m, i) =>
          !(i === 0 && m.role === 'assistant' && m.content === welcome.content),
      );
      const { data } = await axios.post<{ reply: string }>('/support/chat', {
        messages: apiMessages,
        isAuthenticated,
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
          ?.message;
      const textErr = Array.isArray(msg) ? msg.join(', ') : msg;
      setError(
        typeof textErr === 'string'
          ? textErr
          : 'Не удалось отправить сообщение. Проверьте OPENROUTER_API_KEY в backend/.env',
      );
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, isAuthenticated]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="support-chat">
      {open && (
        <div className="support-chat__panel" role="dialog" aria-label="Чат поддержки">
          <header className="support-chat__header">
            <div>
              <Text strong>Поддержка</Text>
              <Text type="secondary" className="support-chat__subtitle">
                Онлайн-консультант
              </Text>
            </div>
            <button
              type="button"
              className="support-chat__icon-btn"
              onClick={() => setOpen(false)}
              aria-label="Закрыть чат"
            >
              <CloseOutlined />
            </button>
          </header>

          <div className="support-chat__messages" ref={listRef}>
            {messages.map((m, i) => (
              <div
                key={`${m.role}-${i}`}
                className={`support-chat__bubble support-chat__bubble--${m.role}`}
              >
                {m.role === 'assistant' ? renderChatMessage(m.content) : m.content}
              </div>
            ))}
            {loading && (
              <div className="support-chat__bubble support-chat__bubble--assistant">
                <Spin size="small" /> <span style={{ marginLeft: 8 }}>Печатает…</span>
              </div>
            )}
          </div>

          {error && <div className="support-chat__error">{error}</div>}

          <div className="support-chat__actions">
            {isAuthenticated ? (
              <Link to="/app/my-orders" className="support-chat__action-btn">
                Создать заказ
              </Link>
            ) : (
              <>
                <Link to="/login" className="support-chat__action-btn">
                  Войти
                </Link>
                <Link to="/register" className="support-chat__action-btn support-chat__action-btn--secondary">
                  Регистрация
                </Link>
              </>
            )}
          </div>

          <footer className="support-chat__footer">
            <Input.TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ваш вопрос…"
              autoSize={{ minRows: 1, maxRows: 4 }}
              disabled={loading}
              maxLength={2000}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={send}
              loading={loading}
              disabled={!input.trim()}
              aria-label="Отправить"
            />
          </footer>
        </div>
      )}

      <button
        type="button"
        className={`support-chat__toggle ${open ? 'support-chat__toggle--open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Свернуть чат' : 'Открыть чат поддержки'}
        aria-expanded={open}
      >
        {open ? <CloseOutlined /> : <MessageOutlined />}
        {!open && <span className="support-chat__toggle-label">Поддержка</span>}
      </button>
    </div>
  );
};

export default SupportChat;
