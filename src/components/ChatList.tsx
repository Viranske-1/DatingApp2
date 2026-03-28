import React, { useState } from 'react';
import { Search, MoreHorizontal } from 'lucide-react';
import { MOCK_CHATS, MOCK_PROFILES } from '../constants';
import { Chat } from '../types';

interface ChatListProps {
  onChatSelect: (chat: Chat) => void;
}

export const ChatList: React.FC<ChatListProps> = ({ onChatSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChats = MOCK_CHATS.filter(chat => 
    chat.userName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredProfiles = MOCK_PROFILES.filter(profile =>
    profile.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-100 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-stone-900">Messages</h1>
          <button className="p-2 hover:bg-stone-50 rounded-full" aria-label="More options">
            <MoreHorizontal className="size-5 text-stone-600" />
          </button>
        </div>
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-stone-400 pointer-events-none" aria-hidden="true" />
          <input 
            type="text" 
            placeholder="Search matches..." 
            aria-label="Search matches"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-stone-50 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-1 focus:ring-brand-rose/30"
          />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {/* New Matches Section */}
        <div className="p-6">
          <h2 className="text-xs font-bold text-brand-blush uppercase tracking-widest mb-4">New Matches</h2>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {filteredProfiles.slice(0, 5).map(profile => (
              <button 
                key={profile.id} 
                onClick={() => onChatSelect({
                  id: `new-${profile.id}`,
                  userName: profile.name,
                  userImageUrl: profile.imageUrl,
                  lastMessage: 'Say hi!',
                  timestamp: 'Just now',
                  isOnline: true
                })}
                className="flex flex-col items-center gap-2 shrink-0 cursor-pointer" 
                aria-label={`Start chat with ${profile.name}`}
              >
                <div className="relative">
                  <div 
                    className="size-16 rounded-full bg-cover bg-center border-2 border-brand-rose p-0.5"
                    style={{ backgroundImage: `url("${profile.imageUrl}")` }}
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-0 right-0 size-4 bg-brand-rose border-2 border-white rounded-full flex items-center justify-center" aria-label="Online now">
                    <div className="size-1.5 bg-white rounded-full animate-pulse" />
                  </div>
                </div>
                <p className="text-[10px] font-bold text-brand-deep">{profile.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Conversations Section */}
        <div className="px-6 pb-6">
          <h2 className="text-xs font-bold text-brand-blush uppercase tracking-widest mb-4">Messages</h2>
          <div className="flex flex-col gap-4">
            {filteredChats.map(chat => (
              <button 
                key={chat.id} 
                onClick={() => onChatSelect(chat)}
                aria-label={`Chat with ${chat.userName}. Last message: ${chat.lastMessage}`}
                className="flex items-center gap-4 p-2 -mx-2 hover:bg-stone-50 rounded-2xl transition-colors text-left"
              >
                <div className="relative">
                  <div 
                    className="size-14 rounded-full bg-cover bg-center"
                    style={{ backgroundImage: `url("${chat.userImageUrl}")` }}
                    aria-hidden="true"
                  />
                  {chat.isOnline && (
                    <div className="absolute bottom-0 right-0 size-3.5 bg-green-500 border-2 border-white rounded-full" aria-label="Online" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-serif text-base font-bold text-stone-900 truncate">{chat.userName}</h3>
                    <span className="text-[10px] text-stone-400 font-medium">{chat.timestamp}</span>
                  </div>
                  <p className="text-sm text-stone-500 truncate">{chat.lastMessage}</p>
                </div>
              </button>
            ))}
            
            {filteredChats.length === 0 && searchQuery && (
              <div className="text-center py-10">
                <p className="text-stone-400 text-sm">No conversations found for "{searchQuery}"</p>
              </div>
            )}
            
            {/* Mocking more conversations */}
            <div className="flex items-center gap-4 p-2 -mx-2 opacity-60">
              <div className="size-14 rounded-full bg-stone-200" />
              <div className="flex-1">
                <div className="h-4 bg-stone-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-stone-100 rounded w-2/3" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
