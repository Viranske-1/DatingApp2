import React, { useState, useEffect } from 'react';
import { Crown, Search, Home, Heart, Sparkles, MessageCircle, User, SlidersHorizontal, MessageSquare, Settings, Bot, LogOut } from 'lucide-react';
import { cn } from './lib/utils';
import { MatchesGrid } from './components/MatchesGrid';
import { SwipeInterface } from './components/SwipeInterface';
import { LandingPage } from './components/LandingPage';
import { ProfilePage } from './components/ProfilePage';
import { ChatScreen } from './components/ChatScreen';
import { LikesPage } from './components/LikesPage';
import { ChatList } from './components/ChatList';
import { FilterModal } from './components/FilterModal';
import { SettingsPage } from './components/SettingsPage';
import { EditProfile } from './components/EditProfile';
import { AIAssistant } from './components/AIAssistant';
import { MOCK_PROFILES, MOCK_CHATS } from './constants';
import { Chat } from './types';
import { auth, googleProvider, signInWithPopup, onAuthStateChanged, db, handleFirestoreError, OperationType } from './firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

type Screen = 'home' | 'discover' | 'likes' | 'chat' | 'profile' | 'landing' | 'assistant';
type HomeTab = 'all' | 'recent';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('landing');
  const [user, setUser] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [homeTab, setHomeTab] = useState<HomeTab>('all');
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [discoverTab, setDiscoverTab] = useState<'nearby' | 'discover'>('nearby');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setCurrentScreen('home');
        
        // Sync with Firestore
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'Spark User',
              email: firebaseUser.email,
              imageUrl: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/400/600`,
              createdAt: serverTimestamp(),
              role: 'New Member',
              bio: 'I just joined Spark!',
              interests: ['Dating', 'Spark'],
              location: 'Unknown'
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'users');
        }
      } else {
        setUser(null);
        setCurrentScreen('landing');
      }
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setCurrentScreen('landing');
      setSelectedChat(null);
      setIsSettingsOpen(false);
      setIsEditProfileOpen(false);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleChatSelect = (chat: Chat) => {
    setSelectedChat(chat);
    setCurrentScreen('chat');
  };

  const handleMessageProfile = (profile: any) => {
    const existingChat = MOCK_CHATS.find(c => c.userName === profile.name);
    if (existingChat) {
      handleChatSelect(existingChat);
    } else {
      const newChat: Chat = {
        id: `temp-${profile.id}`,
        userName: profile.name,
        userImageUrl: profile.imageUrl,
        lastMessage: 'Start a conversation!',
        timestamp: 'Just now',
        isOnline: true
      };
      handleChatSelect(newChat);
    }
  };

  const handleUpgrade = () => {
    alert('Welcome to Spark Gold! ✨ You now have premium access.');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <div className="flex flex-col h-full">
            <header className="sticky top-0 z-50 bg-background-light/80 backdrop-blur-md border-b border-brand-blush/20">
              <div className="flex items-center p-4 justify-between max-w-2xl mx-auto w-full">
                <Crown className="size-6 text-brand-deep" aria-hidden="true" />
                <h1 className={cn("text-brand-deep text-2xl font-serif font-bold leading-tight tracking-tight flex-1 text-center italic transition-all duration-300", isSearchVisible ? "opacity-0 scale-95 w-0 overflow-hidden" : "opacity-100 scale-100")}>Spark</h1>
                <div className={cn("flex items-center transition-all duration-300 overflow-hidden", isSearchVisible ? "flex-1 opacity-100 w-full" : "w-0 opacity-0")}>
                  <input 
                    autoFocus
                    type="text"
                    placeholder="Search matches..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-brand-blush/10 border-none rounded-full py-1.5 px-4 text-sm focus:ring-1 focus:ring-brand-rose/30 text-brand-deep placeholder:text-brand-blush/60"
                  />
                </div>
                <button 
                  onClick={() => {
                    setIsSearchVisible(!isSearchVisible);
                    if (isSearchVisible) setSearchQuery('');
                  }}
                  aria-label={isSearchVisible ? "Close search" : "Search matches"}
                  className="flex cursor-pointer items-center justify-center rounded-full size-10 hover:bg-brand-blush/10 transition-colors"
                >
                  <Search className={cn("size-6 text-brand-deep transition-transform", isSearchVisible && "rotate-90")} />
                </button>
              </div>
              <div className="max-w-2xl mx-auto w-full">
                <div className="flex px-4 gap-8">
                  <button 
                    onClick={() => setHomeTab('all')}
                    aria-label="Show all matches"
                    aria-pressed={homeTab === 'all'}
                    className={cn(
                      "flex flex-col items-center justify-center border-b-2 pb-3 pt-2 transition-colors cursor-pointer",
                      homeTab === 'all' ? "border-brand-rose text-brand-deep" : "border-transparent text-brand-blush"
                    )}
                  >
                    <p className="text-sm font-bold tracking-wide uppercase">All Matches</p>
                  </button>
                  <button 
                    onClick={() => setHomeTab('recent')}
                    aria-label="Show recent matches"
                    aria-pressed={homeTab === 'recent'}
                    className={cn(
                      "flex flex-col items-center justify-center border-b-2 pb-3 pt-2 transition-colors cursor-pointer",
                      homeTab === 'recent' ? "border-brand-rose text-brand-deep" : "border-transparent text-brand-blush"
                    )}
                  >
                    <p className="text-sm font-bold tracking-wide uppercase">Recent</p>
                  </button>
                </div>
              </div>
            </header>
            <main className="flex-1 p-4 max-w-2xl mx-auto w-full overflow-y-auto">
              {homeTab === 'all' ? (
                <MatchesGrid onMessageClick={handleMessageProfile} searchQuery={searchQuery} />
              ) : (
                <RecentMatches onProfileClick={handleMessageProfile} searchQuery={searchQuery} />
              )}
            </main>
            <div className="fixed bottom-24 right-6 z-40">
              <button 
                onClick={() => setCurrentScreen('landing')}
                aria-label="View landing page"
                className="flex size-14 cursor-pointer items-center justify-center rounded-full bg-brand-rose text-brand-deep shadow-2xl hover:scale-105 transition-transform active:scale-95"
              >
                <Sparkles className="size-6" />
              </button>
            </div>
          </div>
        );
      case 'likes':
        return <LikesPage onProfileClick={handleMessageProfile} onUpgrade={handleUpgrade} />;
      case 'discover':
        return (
          <div className="flex flex-col h-full bg-white">
            <header className="flex items-center justify-between px-6 pt-6 pb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-rose/10 text-brand-rose">
                <Sparkles className="size-6 fill-current" />
              </div>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-brand-wine italic">Spark</h1>
              <button 
                onClick={() => setIsFilterOpen(true)}
                aria-label="Open filters"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-rose/10 text-brand-deep cursor-pointer"
              >
                <SlidersHorizontal className="size-6" />
              </button>
            </header>
            <div className="mt-2 flex justify-center gap-8 px-6">
              <button 
                onClick={() => setDiscoverTab('nearby')}
                aria-label="Show nearby matches in grid"
                aria-pressed={discoverTab === 'nearby'}
                className={cn(
                  "border-b-2 pb-2 text-sm font-bold transition-all cursor-pointer",
                  discoverTab === 'nearby' ? "border-brand-rose text-brand-deep" : "border-transparent text-gray-400"
                )}
              >
                Nearby
              </button>
              <button 
                onClick={() => setDiscoverTab('discover')}
                aria-label="Discover new people with swipe"
                aria-pressed={discoverTab === 'discover'}
                className={cn(
                  "border-b-2 pb-2 text-sm font-bold transition-all cursor-pointer",
                  discoverTab === 'discover' ? "border-brand-rose text-brand-deep" : "border-transparent text-gray-400"
                )}
              >
                Discover
              </button>
            </div>
            <div className="flex-1 overflow-hidden relative">
              {discoverTab === 'discover' ? (
                <SwipeInterface onMessage={handleMessageProfile} />
              ) : (
                <div className="h-full overflow-y-auto p-4">
                  <MatchesGrid onMessageClick={handleMessageProfile} searchQuery={searchQuery} />
                </div>
              )}
            </div>
            <FilterModal isOpen={isFilterOpen} onClose={() => setIsFilterOpen(false)} />
          </div>
        );
      case 'chat':
        return selectedChat ? (
          <ChatScreen onBack={() => setSelectedChat(null)} chat={selectedChat} />
        ) : (
          <ChatList onChatSelect={handleChatSelect} />
        );
      case 'profile':
        return (
          <div className="flex flex-col h-full">
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white/80 px-6 py-4 backdrop-blur-md">
              <button 
                onClick={() => setIsSettingsOpen(true)}
                aria-label="Open settings"
                className="flex size-10 items-center justify-center rounded-full bg-stone-50 text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <Settings className="size-6" />
              </button>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-stone-900">Profile</h1>
              <button 
                onClick={() => setIsEditProfileOpen(true)}
                aria-label="Edit your profile"
                className="text-sm font-semibold tracking-wide text-brand-rose uppercase cursor-pointer"
              >
                Edit
              </button>
            </header>
            <ProfilePage user={user} />
            {isSettingsOpen && (
              <div className="fixed inset-0 z-[60] bg-white">
                <SettingsPage onBack={() => setIsSettingsOpen(false)} onLogout={handleLogout} />
              </div>
            )}
            {isEditProfileOpen && (
              <div className="fixed inset-0 z-[60] bg-white">
                <EditProfile user={user} onBack={() => setIsEditProfileOpen(false)} />
              </div>
            )}
          </div>
        );
      case 'assistant':
        return <AIAssistant />;
      case 'landing':
        return (
          <div className="h-full relative">
            <LandingPage 
              onSignUp={handleGoogleSignIn} 
              onLearnMore={() => setHomeTab('recent')}
              onViewAll={() => setHomeTab('all')}
            />
          </div>
        );
      default:
        return null;
    }
  };

  if (!isAuthReady) {
    return (
      <div className="h-screen flex items-center justify-center bg-background-light">
        <Bot className="size-12 text-brand-rose animate-pulse" />
      </div>
    );
  }

  if (!user && currentScreen !== 'landing') {
    setCurrentScreen('landing');
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-background-light shadow-2xl relative overflow-hidden">
      <div className="flex-1 overflow-hidden">
        {renderScreen()}
      </div>

      {user && currentScreen !== 'landing' && (
        <footer className="sticky bottom-0 z-50 w-full bg-brand-deep">
          <div className="flex gap-2 border-t border-brand-wine bg-brand-wine px-4 pb-6 pt-2">
            <NavButton 
              active={currentScreen === 'home'} 
              onClick={() => setCurrentScreen('home')}
              icon={<Home className="size-6" />}
              label="Home"
            />
            <NavButton 
              active={currentScreen === 'likes'} 
              onClick={() => setCurrentScreen('likes')}
              icon={<Heart className="size-6" />}
              label="Likes"
            />
            <NavButton 
              active={currentScreen === 'discover'} 
              onClick={() => setCurrentScreen('discover')}
              icon={<Sparkles className="size-6" />}
              label="Matches"
            />
            <NavButton 
              active={currentScreen === 'assistant'} 
              onClick={() => setCurrentScreen('assistant')}
              icon={<Bot className="size-6" />}
              label="AI Coach"
            />
            <NavButton 
              active={currentScreen === 'chat'} 
              onClick={() => setCurrentScreen('chat')}
              icon={<MessageSquare className="size-6" />}
              label="Chat"
            />
            <NavButton 
              active={currentScreen === 'profile'} 
              onClick={() => setCurrentScreen('profile')}
              icon={<User className="size-6" />}
              label="Profile"
            />
          </div>
        </footer>
      )}
    </div>
  );
}

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex flex-1 flex-col items-center justify-end gap-1 transition-colors",
      active ? "text-white" : "text-brand-blush"
    )}
  >
    <div className="flex h-8 items-center justify-center">
      {icon}
    </div>
    <p className="text-[10px] font-bold uppercase tracking-widest">{label}</p>
  </button>
);

const ArrowLeft: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const RecentMatches: React.FC<{ onProfileClick?: (profile: any) => void; searchQuery?: string }> = ({ onProfileClick, searchQuery = '' }) => {
  const filteredProfiles = MOCK_PROFILES.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const recent = filteredProfiles.slice(0, 2);
  const newConnections = filteredProfiles.slice(2, 6);

  if (filteredProfiles.length === 0 && searchQuery) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Search className="size-12 text-brand-blush/20 mb-4" />
        <p className="text-brand-blush font-medium">No matches found for "{searchQuery}"</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {recent.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-bold text-brand-blush uppercase tracking-widest">Active in the last hour</h3>
          <div className="grid grid-cols-2 gap-4">
            {recent.map(profile => (
              <div 
                key={profile.id} 
                onClick={() => onProfileClick?.(profile)}
                role="button"
                aria-label={`View profile of ${profile.name}, ${profile.age}. ${profile.role}`}
                className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-brand-wine shadow-lg cursor-pointer hover:scale-[1.02] transition-transform"
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `linear-gradient(0deg, rgba(50, 28, 26, 0.8) 0%, transparent 50%), url("${profile.imageUrl}")` }}
                  aria-hidden="true"
                />
                <div className="absolute top-2 right-2 size-3 bg-green-500 border-2 border-white rounded-full" aria-label="Online now"></div>
                <div className="absolute bottom-0 left-0 p-3 text-white">
                  <p className="font-serif text-base font-semibold">{profile.name}, {profile.age}</p>
                  <p className="text-[10px] text-brand-rose-dark font-bold">{profile.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {newConnections.length > 0 && (
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-bold text-brand-blush uppercase tracking-widest">New Connections</h3>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {newConnections.map(profile => (
              <div 
                key={profile.id} 
                onClick={() => onProfileClick?.(profile)}
                role="button"
                aria-label={`View profile of ${profile.name}`}
                className="flex flex-col items-center gap-2 shrink-0 cursor-pointer hover:scale-105 transition-transform"
              >
                <div 
                  className="size-16 rounded-full bg-cover bg-center border-2 border-brand-rose p-0.5"
                  style={{ backgroundImage: `url("${profile.imageUrl}")` }}
                  aria-hidden="true"
                />
                <p className="text-[10px] font-bold text-brand-deep">{profile.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
