export interface Profile {
  id: string;
  name: string;
  age: number;
  role: string;
  imageUrl: string;
  distance?: string;
  bio?: string;
  interests?: string[];
  isNew?: boolean;
}

export interface Message {
  id: string;
  text?: string;
  imageUrl?: string;
  senderId: string;
  timestamp: string;
  isMe: boolean;
  status?: 'sent' | 'delivered' | 'read';
}

export interface Chat {
  id: string;
  userName: string;
  userImageUrl: string;
  lastMessage: string;
  timestamp: string;
  isOnline: boolean;
}
