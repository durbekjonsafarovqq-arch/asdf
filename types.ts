
export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export type Tab = 'chat' | 'image';

export interface Message {
  id: string;
  role: Role;
  content: string;
  image?: string; // Base64 encoded image string
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}
