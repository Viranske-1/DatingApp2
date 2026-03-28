import React from 'react';
import { MOCK_PROFILES } from '../constants';
import { MessageCircle, Search } from 'lucide-react';

interface MatchesGridProps {
  onMessageClick?: (profile: any) => void;
  searchQuery?: string;
}

export const MatchesGrid: React.FC<MatchesGridProps> = ({ onMessageClick, searchQuery = '' }) => {
  const filteredProfiles = MOCK_PROFILES.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (filteredProfiles.length === 0 && searchQuery) {
    return (
      <div className="col-span-2 flex flex-col items-center justify-center py-20 text-center">
        <Search className="size-12 text-brand-blush/20 mb-4" />
        <p className="text-brand-blush font-medium">No matches found for "{searchQuery}"</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6">
      {filteredProfiles.map((profile) => (
        <div 
          key={profile.id}
          role="button"
          aria-label={`View profile of ${profile.name}, ${profile.age}. ${profile.role}`}
          className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-brand-wine shadow-xl transition-transform active:scale-95 cursor-pointer"
        >
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ 
              backgroundImage: `linear-gradient(0deg, rgba(50, 28, 26, 0.8) 0%, rgba(50, 28, 26, 0) 50%), url("${profile.imageUrl}")` 
            }}
            aria-hidden="true"
          />
          <div className="absolute bottom-0 left-0 right-0 p-4 flex justify-between items-end">
            <div className="text-white">
              <h3 className="font-serif text-lg font-semibold">{profile.name}, {profile.age}</h3>
              <p className="text-xs text-brand-rose-dark font-bold">{profile.role}</p>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onMessageClick?.(profile);
              }}
              aria-label={`Message ${profile.name}`}
              className="flex size-10 items-center justify-center rounded-full bg-brand-rose text-brand-deep shadow-lg hover:scale-110 transition-transform cursor-pointer"
            >
              <MessageCircle className="size-5 fill-current" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
