import React from 'react';
import { Link } from 'react-router-dom';

const MD_LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/** Рендер текста чата с markdown-ссылками [текст](url). */
export function renderChatMessage(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = MD_LINK.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(<span key={key++}>{text.slice(last, match.index)}</span>);
    }
    const label = match[1];
    const href = match[2];
    const isInternal = href.startsWith('/') || href.startsWith(window.location.origin);
    const path = isInternal
      ? href.replace(window.location.origin, '')
      : href;

    parts.push(
      isInternal ? (
        <Link key={key++} to={path} className="support-chat__link">
          {label}
        </Link>
      ) : (
        <a
          key={key++}
          href={href}
          className="support-chat__link"
          target="_blank"
          rel="noopener noreferrer"
        >
          {label}
        </a>
      ),
    );
    last = match.index + match[0].length;
  }

  if (last < text.length) {
    parts.push(<span key={key++}>{text.slice(last)}</span>);
  }

  return parts.length ? parts : text;
}
