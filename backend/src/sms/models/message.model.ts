export enum MessageStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  FAILED_MAX_RETRIES = 'FAILED_MAX_RETRIES',
}

export interface Message {
  id?: string;
  content: string;
}

export interface PersistedMessage extends Message {
  id: string; // Required for persisted
  status: MessageStatus;
  attemptCount: number;
  nextScheduledRetryAt: number | null; // Timestamp
  createdAt: number;
  lastUpdated: number;
  history: { timestamp: number; status: string; note?: string }[];
}
