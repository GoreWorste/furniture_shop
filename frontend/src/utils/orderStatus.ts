export const ACTIVE_ORDER_STATUSES = ['NEW', 'PENDING', 'IN_PROGRESS'] as const;
export const HISTORY_ORDER_STATUSES = ['COMPLETED', 'CANCELLED'] as const;

/** Допустимые переходы только вперёд (без отката) */
export const STATUS_TRANSITIONS: Record<string, string[]> = {
  NEW: ['PENDING', 'CANCELLED'],
  PENDING: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export const getAllowedNextStatusCodes = (currentCode: string): string[] =>
  STATUS_TRANSITIONS[currentCode] ?? [];

export const isActiveOrder = (code?: string): boolean =>
  !!code && ACTIVE_ORDER_STATUSES.includes(code as (typeof ACTIVE_ORDER_STATUSES)[number]);

export const isHistoryOrder = (code?: string): boolean =>
  !!code && HISTORY_ORDER_STATUSES.includes(code as (typeof HISTORY_ORDER_STATUSES)[number]);
