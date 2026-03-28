import { Profile, Chat, Message } from './types';

export const MOCK_PROFILES: Profile[] = [
  {
    id: '1',
    name: 'Sophia',
    age: 26,
    role: 'Marketing Director',
    imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop',
    distance: '3 miles away',
    bio: 'Coffee lover and travel enthusiast.',
    interests: ['Travel', 'Coffee', 'Art'],
    isNew: true
  },
  {
    id: '2',
    name: 'Julian',
    age: 29,
    role: 'Architect',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000&auto=format&fit=crop',
    distance: '5 miles away'
  },
  {
    id: '3',
    name: 'Isabella',
    age: 24,
    role: 'Visual Artist',
    imageUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1000&auto=format&fit=crop',
    distance: '2 miles away',
    bio: 'Obsessed with mid-century modern architecture, vintage silk scarves, and finding the perfect espresso martini.',
    interests: ['Arts & Culture', 'Frequent Flyer', 'Fine Dining', 'Mixology']
  },
  {
    id: '4',
    name: 'Elena',
    age: 27,
    role: 'Interior Designer',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: '5',
    name: 'Marcus',
    age: 31,
    role: 'Product Lead',
    imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1000&auto=format&fit=crop'
  },
  {
    id: '6',
    name: 'Clara',
    age: 25,
    role: 'Journalist',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1000&auto=format&fit=crop'
  }
];

export const MOCK_CHATS: Chat[] = [
  {
    id: '1',
    userName: 'Julianne',
    userImageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1000&auto=format&fit=crop',
    lastMessage: 'Better. Here\'s a snap I took...',
    timestamp: '10:30 AM',
    isOnline: true
  }
];

export const MOCK_MESSAGES: Message[] = [
  {
    id: '1',
    text: 'Hey! I saw you were at that jazz club last night. The one with the velvet seats?',
    senderId: 'julianne',
    timestamp: '10:24 AM',
    isMe: false
  },
  {
    id: '2',
    text: 'Yes! Blue Note. It\'s my absolute favorite spot in the city. How did you know?',
    senderId: 'me',
    timestamp: '10:26 AM',
    isMe: true,
    status: 'read'
  },
  {
    id: '3',
    text: 'I recognized the lighting in your story! ✨ I\'ve been dying to go there. Is the live music as good as they say?',
    senderId: 'julianne',
    timestamp: '10:28 AM',
    isMe: false
  },
  {
    id: '4',
    imageUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=1000&auto=format&fit=crop',
    senderId: 'me',
    timestamp: '10:30 AM',
    isMe: true,
    status: 'read'
  },
  {
    id: '5',
    text: 'Better. Here\'s a snap I took. We should definitely go together next Tuesday!',
    senderId: 'me',
    timestamp: '10:30 AM',
    isMe: true,
    status: 'delivered'
  }
];
