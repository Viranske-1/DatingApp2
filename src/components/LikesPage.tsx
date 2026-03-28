import React from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { MOCK_PROFILES } from '../constants';

interface LikesPageProps {
  onProfileClick?: (profile: any) => void;
  onUpgrade?: () => void;
}

export const LikesPage: React.FC<LikesPageProps> = ({ onProfileClick, onUpgrade }) => {
  // Mocking some profiles that "liked" the user
  const likedBy = MOCK_PROFILES.slice(3, 6);

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-100 px-6 py-4">
        <h1 className="font-serif text-2xl font-bold text-stone-900">Likes</h1>
        <p className="text-xs text-stone-400 font-medium uppercase tracking-widest mt-1">3 people like you</p>
      </header>

      <main className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          {likedBy.map((profile) => (
            <div 
              key={profile.id}
              onClick={() => onProfileClick?.(profile)}
              role="button"
              aria-label={`View profile of ${profile.name}, ${profile.age}. ${profile.role}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-brand-wine shadow-lg cursor-pointer hover:scale-[1.02] transition-transform"
            >
              <div 
                className="absolute inset-0 bg-cover bg-center blur-[2px] group-hover:blur-0 transition-all duration-500"
                style={{ 
                  backgroundImage: `linear-gradient(0deg, rgba(50, 28, 26, 0.6) 0%, transparent 50%), url("${profile.imageUrl}")` 
                }}
                aria-hidden="true"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" aria-hidden="true" />
              
              <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                <p className="font-serif text-base font-semibold">{profile.name}, {profile.age}</p>
                <p className="text-[10px] text-brand-rose-dark font-medium">{profile.role}</p>
              </div>

              <div className="absolute top-2 right-2">
                <div className="bg-brand-rose p-1.5 rounded-full shadow-md" aria-label="Liked you">
                  <Heart className="size-3 text-brand-deep fill-current" />
                </div>
              </div>
            </div>
          ))}

          {/* Blur/Upsell card */}
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-100 flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-stone-200">
            <div className="bg-white p-3 rounded-full shadow-sm mb-3" aria-hidden="true">
              <Sparkles className="size-6 text-brand-rose" />
            </div>
            <p className="text-sm font-bold text-stone-900">See more likes</p>
            <p className="text-[10px] text-stone-500 mt-1">Upgrade to Premium to see everyone who likes you.</p>
            <button 
              onClick={onUpgrade}
              aria-label="Upgrade to Premium to see more likes"
              className="mt-4 bg-brand-rose text-brand-deep text-[10px] font-bold px-4 py-2 rounded-full shadow-sm cursor-pointer active:scale-95 transition-transform"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

const Sparkles: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);
