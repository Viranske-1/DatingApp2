import React, { useEffect, useState } from 'react';
import { Settings, BadgeCheck, Briefcase, MapPin, Palette, Plane, Utensils, GlassWater, Music, Video, Sparkles } from 'lucide-react';
import { User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

interface ProfilePageProps {
  user: User | null;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ user }) => {
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) {
        setProfileData(doc.data());
      }
    });
    return () => unsub();
  }, [user]);

  if (!profileData) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-rose"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 pb-24 overflow-y-auto h-full bg-white">
      {/* Photo Gallery Section */}
      <div className="relative px-4 pt-4">
        <div className="group relative aspect-[3/4] overflow-hidden rounded-2xl shadow-xl">
          <img 
            alt={`${profileData.name}'s profile photo`} 
            className="h-full w-full object-cover" 
            src={profileData.photoURL || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1000&auto=format&fit=crop'}
            referrerPolicy="no-referrer"
          />
          {profileData.videoUrl && (
            <div className="absolute top-4 right-4 bg-brand-rose/80 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
              <Sparkles className="size-3 text-white" />
              <span className="text-[10px] font-bold text-white uppercase">AI Video Intro</span>
            </div>
          )}
        </div>
      </div>

      {/* Profile Info */}
      <div className="px-6 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-3xl font-bold text-stone-900">{profileData.name}, {profileData.age || 25}</h2>
            <p className="mt-1 flex items-center gap-1 text-stone-500">
              <Briefcase className="size-4" aria-hidden="true" />
              <span aria-label={`Job title: ${profileData.role || 'Member'}`}>{profileData.role || 'Spark Member'}</span>
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-rose/10 text-brand-rose shadow-sm" aria-label="Verified profile">
            <BadgeCheck className="size-6 fill-current" />
          </div>
        </div>

        {/* AI Music Section */}
        {profileData.musicUrl && (
          <div className="mt-6 bg-stone-50 p-4 rounded-2xl border border-stone-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-brand-rose rounded-full">
                <Music className="size-4 text-white" />
              </div>
              <span className="text-xs font-bold text-stone-600 uppercase tracking-wider">Profile Soundtrack</span>
            </div>
            <audio src={profileData.musicUrl} controls className="h-8 w-full" />
          </div>
        )}

        {/* Bio Section */}
        <div className="mt-8">
          <h3 className="font-serif text-xl font-bold text-stone-900">About me</h3>
          <p className="mt-3 leading-relaxed text-stone-600">
            {profileData.bio || "No bio yet. Add one to spark a connection!"}
          </p>
        </div>

        {/* Interests Section */}
        <div className="mt-8">
          <h3 className="font-serif text-xl font-bold text-stone-900">My Spark</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {(profileData.interests || ['Arts', 'Travel', 'Dining']).map((interest: string) => (
              <InterestTag key={interest} icon={<Sparkles className="size-4" />} label={interest} />
            ))}
          </div>
        </div>

        {/* Location */}
        <div className="mt-8 flex items-center justify-between rounded-xl bg-stone-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-white text-stone-400">
              <MapPin className="size-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Location</p>
              <p className="text-sm font-bold text-stone-900">{profileData.location || 'New York, NY'}</p>
            </div>
          </div>
          <p className="text-xs font-medium text-stone-500">Nearby</p>
        </div>
      </div>
    </div>
  );
};

const InterestTag: React.FC<{ icon: React.ReactNode; label: string }> = ({ icon, label }) => (
  <span 
    aria-label={`Interest: ${label}`}
    className="flex items-center gap-1.5 rounded-full border border-stone-100 bg-white px-4 py-2 text-sm font-medium text-stone-700 shadow-sm"
  >
    <span className="text-brand-rose" aria-hidden="true">{icon}</span> {label}
  </span>
);
