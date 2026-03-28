import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Plus, X, ChevronRight, Loader2, Music, Video, Sparkles, ImagePlus, Trash2 } from 'lucide-react';
import { MOCK_PROFILES } from '../constants';
import { generateProfileMusic, generateVideoIntro } from '../services/geminiService';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';

interface EditProfileProps {
  user: User | null;
  onBack: () => void;
}

export const EditProfile: React.FC<EditProfileProps> = ({ user, onBack }) => {
  const [bio, setBio] = useState('');
  const [photos, setPhotos] = useState<(string | null)[]>(new Array(6).fill(null));
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingMusic, setIsGeneratingMusic] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [profileMusic, setProfileMusic] = useState<string | null>(null);
  const [profileVideo, setProfileVideo] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileData, setProfileData] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeSlotRef = useRef<number | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfileData(data);
          setBio(data.bio || '');
          setProfileMusic(data.musicUrl || null);
          setProfileVideo(data.videoUrl || null);
          const initialPhotos = new Array(6).fill(null);
          if (data.photoURL) initialPhotos[0] = data.photoURL;
          setPhotos(initialPhotos);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleGenerateMusic = async () => {
    setIsGeneratingMusic(true);
    try {
      const musicUrl = await generateProfileMusic(bio);
      setProfileMusic(musicUrl);
    } catch (error) {
      console.error("Music generation error:", error);
    } finally {
      setIsGeneratingMusic(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!photos[0]) return;
    setIsGeneratingVideo(true);
    try {
      const videoUrl = await generateVideoIntro(photos[0], bio);
      setProfileVideo(videoUrl);
    } catch (error) {
      console.error("Video generation error:", error);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handlePhotoClick = (index: number) => {
    activeSlotRef.current = index;
    fileInputRef.current?.click();
  };

  const handleAddFromGallery = () => {
    const nextEmptyIndex = photos.findIndex(p => p === null);
    if (nextEmptyIndex !== -1) {
      handlePhotoClick(nextEmptyIndex);
    } else {
      alert('You have reached the maximum number of photos (6).');
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || activeSlotRef.current === null) return;

    const file = files[0];
    const index = activeSlotRef.current;

    // Validation
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }

    // Max size 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB.');
      return;
    }

    setIsUploading(index);

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPhotos(prev => {
        const next = [...prev];
        next[index] = result;
        return next;
      });
      setIsUploading(null);
      activeSlotRef.current = null;
    };
    reader.onerror = () => {
      alert('Failed to read file.');
      setIsUploading(null);
    };
    reader.readAsDataURL(file);
    
    event.target.value = '';
  };

  const removePhoto = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const newPhotos = [...photos];
    newPhotos[index] = null;
    setPhotos(newPhotos);
  };

  const handleSave = async () => {
    if (!user) {
      onBack();
      return;
    }

    setIsSaving(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        bio,
        musicUrl: profileMusic,
        videoUrl: profileVideo,
        updatedAt: new Date()
      });
      onBack();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddInterest = () => {
    // Mock adding an interest
    const newInterest = prompt('Enter a new interest:');
    if (newInterest) {
      alert(`Added ${newInterest} to your profile!`);
    }
  };

  const handleEditInfo = (field: string) => {
    const currentValue = field === 'Job Title' ? profileData?.role : '';
    const newValue = prompt(`Edit ${field}:`, currentValue);
    if (newValue) {
      alert(`Updated ${field} to: ${newValue}`);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-stone-50">
        <Loader2 className="size-8 animate-spin text-brand-rose" />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="flex flex-col h-full bg-stone-50"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white/80 px-6 py-4 backdrop-blur-md">
        <button onClick={onBack} aria-label="Cancel editing" className="text-sm font-semibold text-stone-600 cursor-pointer">Cancel</button>
        <h1 className="font-serif text-xl font-bold text-stone-900">Edit Profile</h1>
        <button 
          onClick={handleSave} 
          disabled={isSaving}
          aria-label="Save changes" 
          className="text-sm font-semibold text-brand-rose-dark cursor-pointer disabled:opacity-50 flex items-center gap-2"
        >
          {isSaving && <Loader2 className="size-3 animate-spin" />}
          Save
        </button>
      </header>

      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        aria-label="Upload profile photo"
        onChange={handleFileChange}
      />

      <div className="flex-1 overflow-y-auto pb-10">
        <div className="px-6 pt-6 flex justify-between items-center">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Photos</h3>
          <button 
            onClick={handleAddFromGallery}
            className="text-xs font-bold text-brand-rose flex items-center gap-1 hover:text-brand-rose-dark transition-colors"
          >
            <ImagePlus className="size-3" />
            Add from Gallery
          </button>
        </div>
        <div className="p-6 grid grid-cols-3 gap-2">
          {photos.map((photo, index) => {
            const isMain = index === 0;
            return (
              <div 
                key={index}
                onClick={() => handlePhotoClick(index)}
                role="button"
                aria-label={photo ? `Change photo ${index + 1}` : `Add photo to slot ${index + 1}`}
                className={`relative rounded-2xl overflow-hidden bg-stone-200 cursor-pointer hover:bg-stone-300 transition-all group ${
                  isMain ? 'col-span-2 row-span-2 aspect-[3/4]' : 'aspect-square'
                }`}
              >
                {photo ? (
                  <>
                    <img src={photo} alt={`Profile photo ${index + 1}`} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    <button 
                      onClick={(e) => removePhoto(index, e)}
                      aria-label={`Remove photo ${index + 1}`}
                      className="absolute bottom-2 right-2 size-8 bg-brand-rose rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform"
                    >
                      <X className="size-4" />
                    </button>
                  </>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-stone-400">
                    {isUploading === index ? (
                      <Loader2 className="size-6 animate-spin text-brand-rose" aria-label="Uploading..." />
                    ) : (
                      index < 3 ? <Plus className="size-6" aria-hidden="true" /> : <Camera className="size-6" aria-hidden="true" />
                    )}
                  </div>
                )}
                
                {!photo && !isUploading && (
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-6">
          <section className="px-6 flex gap-2">
            <button 
              onClick={handleGenerateMusic}
              disabled={isGeneratingMusic}
              className="flex-1 bg-white border border-stone-200 p-4 rounded-2xl flex flex-col items-center gap-2 hover:bg-stone-50 transition-colors disabled:opacity-50"
            >
              {isGeneratingMusic ? <Loader2 className="size-5 animate-spin text-brand-rose" /> : <Music className="size-5 text-brand-rose" />}
              <span className="text-[10px] font-bold uppercase tracking-widest text-stone-600">Profile Music</span>
            </button>
            <button 
              onClick={handleGenerateVideo}
              disabled={isGeneratingVideo}
              className="flex-1 bg-white border border-stone-200 p-4 rounded-2xl flex flex-col items-center gap-2 hover:bg-stone-50 transition-colors disabled:opacity-50"
            >
              {isGeneratingVideo ? <Loader2 className="size-5 animate-spin text-brand-rose" /> : <Video className="size-5 text-brand-rose" />}
              <span className="text-[10px] font-bold uppercase tracking-widest text-stone-600">Video Intro</span>
            </button>
          </section>

          {profileMusic && (
            <section className="px-6">
              <div className="bg-brand-rose/10 p-4 rounded-2xl flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-brand-rose rounded-full">
                      <Music className="size-4 text-white" />
                    </div>
                    <span className="text-xs font-bold text-brand-rose-dark">AI Generated Track</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-brand-rose uppercase">Ready to Save</span>
                    <Sparkles className="size-3 text-brand-rose animate-pulse" />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <audio src={profileMusic} controls className="h-8 flex-1" />
                  <button 
                    onClick={() => setProfileMusic(null)}
                    className="p-2 text-stone-400 hover:text-brand-rose transition-colors"
                    title="Remove music"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <p className="text-[10px] text-stone-500 italic px-1">
                  Click 'Save' at the top to permanently add this to your profile.
                </p>
              </div>
            </section>
          )}

          {profileVideo && (
            <section className="px-6">
              <div className="relative aspect-[9/16] max-h-64 mx-auto rounded-2xl overflow-hidden shadow-xl border-2 border-white">
                <video src={profileVideo} autoPlay loop muted className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 bg-brand-rose/80 backdrop-blur-md px-2 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="size-3 text-white" />
                  <span className="text-[8px] font-bold text-white uppercase">AI Video</span>
                </div>
              </div>
            </section>
          )}

          <section>
            <h3 className="px-6 text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">About Me</h3>
            <div className="bg-white border-y border-stone-100 p-6">
              <textarea 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                aria-label="About me biography"
                className="w-full h-32 text-stone-700 text-sm resize-none focus:outline-none"
                placeholder="Tell us about yourself..."
              />
              <p className="text-right text-[10px] text-stone-300 font-bold">{bio.length}/500</p>
            </div>
          </section>

          <section>
            <h3 className="px-6 text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Basic Info</h3>
            <div className="bg-white border-y border-stone-100 divide-y divide-stone-100">
              <div 
                onClick={() => handleEditInfo('Job Title')}
                role="button"
                aria-label={`Edit Job Title, current value: ${profileData?.role || 'Not set'}`}
                className="flex items-center justify-between p-4 px-6 cursor-pointer hover:bg-stone-50 transition-colors"
              >
                <span className="text-sm font-medium text-stone-600">Job Title</span>
                <span className="text-sm text-stone-900">{profileData?.role || 'Add Job Title'}</span>
              </div>
              <div 
                onClick={() => handleEditInfo('Company')}
                role="button"
                aria-label="Edit Company"
                className="flex items-center justify-between p-4 px-6 cursor-pointer hover:bg-stone-50 transition-colors"
              >
                <span className="text-sm font-medium text-stone-600">Company</span>
                <span className="text-sm text-stone-400">Add Company</span>
              </div>
              <div 
                onClick={() => handleEditInfo('Education')}
                role="button"
                aria-label="Edit Education"
                className="flex items-center justify-between p-4 px-6 cursor-pointer hover:bg-stone-50 transition-colors"
              >
                <span className="text-sm font-medium text-stone-600">Education</span>
                <span className="text-sm text-stone-400">Add Education</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="px-6 text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Interests</h3>
            <div className="bg-white border-y border-stone-100 p-6 flex flex-wrap gap-2">
              {(profileData?.interests || ['Arts', 'Travel', 'Dining']).map((interest: string) => (
                <div key={interest} className="px-4 py-2 rounded-full bg-brand-rose/10 text-brand-rose-dark text-xs font-bold" aria-label={`Interest: ${interest}`}>
                  {interest}
                </div>
              ))}
              <button 
                onClick={handleAddInterest}
                aria-label="Add new interest"
                className="px-4 py-2 rounded-full border-2 border-dashed border-stone-200 text-stone-400 text-xs font-bold cursor-pointer hover:bg-stone-50 transition-colors"
              >
                + Add Interest
              </button>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};
