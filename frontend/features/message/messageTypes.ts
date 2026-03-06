export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  receiverId: string;
  message: string;
  createdAt: string;
}

export interface MessageState {
  messages: Message[];
  loading: boolean;
  error: string | null;
}