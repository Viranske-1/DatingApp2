import React, { useState } from 'react';
import { MapPin, Info, RotateCcw, X, Heart, Zap, MessageCircle, Star, Sparkles, Loader2, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_PROFILES } from '../constants';
import { cn } from '../lib/utils';
import { GoogleGenAI } from "@google/genai";
import { speakText, generateAiInsight } from '../services/geminiService';

interface SwipeInterfaceProps {
  onMessage?: (profile: any) => void;
}

export const SwipeInterface: React.FC<SwipeInterfaceProps> = ({ onMessage }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMatch, setIsMatch] = useState(false);
  const [isBoosting, setIsBoosting] = useState(false);
  const [isSuperLiking, setIsSuperLiking] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isOutOfProfiles, setIsOutOfProfiles] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const currentProfile = MOCK_PROFILES[currentIndex % MOCK_PROFILES.length];

  const handleAiInsight = async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setAiInsight(null);
    try {
      const insight = await generateAiInsight(currentProfile);
      setAiInsight(insight);
    } catch (error) {
      console.error("AI Insight error:", error);
      setAiInsight("This profile has a spark that's hard to define!");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLike = () => {
    setIsMatch(true);
  };

  const handleNext = () => {
    if (currentIndex >= MOCK_PROFILES.length - 1) {
      setIsOutOfProfiles(true);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleBoost = () => {
    setIsBoosting(true);
    setTimeout(() => setIsBoosting(false), 2000);
  };

  const handleSuperLike = () => {
    setIsSuperLiking(true);
    setTimeout(() => {
      setIsSuperLiking(false);
      setIsMatch(true);
    }, 1000);
  };

  const handleUndo = () => {
    if (currentIndex > 0) {
      setIsOutOfProfiles(false);
      setCurrentIndex(prev => prev - 1);
    }
  };

  if (isOutOfProfiles) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center bg-stone-50">
        <div className="size-24 rounded-full bg-brand-rose/10 flex items-center justify-center mb-6">
          <RotateCcw className="size-10 text-brand-rose" />
        </div>
        <h2 className="font-serif text-3xl font-bold text-stone-900 mb-2">No more profiles!</h2>
        <p className="text-stone-500 mb-8">You've seen everyone in your area. Try adjusting your filters or check back later.</p>
        <button 
          onClick={() => {
            setIsOutOfProfiles(false);
            setCurrentIndex(0);
          }}
          className="bg-brand-wine text-white font-bold px-8 py-4 rounded-2xl shadow-xl active:scale-95 transition-transform cursor-pointer"
        >
          Start Over
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center p-4 overflow-hidden">
      <AnimatePresence>
        {isMatch && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-brand-wine/95 p-8 text-center backdrop-blur-sm"
          >
            <motion.div 
              initial={{ y: 20, opacity: 0, scale: 0.8 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ type: "spring", damping: 12 }}
            >
              <h2 className="font-serif text-5xl font-bold text-white italic mb-2">It's a Match!</h2>
              <p className="text-brand-rose text-lg mb-12">You and {currentProfile.name} have sparked a connection.</p>
            </motion.div>

            <div className="flex gap-4 mb-12 relative">
              <motion.div 
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="size-24 rounded-full border-4 border-brand-rose overflow-hidden shadow-2xl"
              >
                <img src={currentProfile.imageUrl} alt="Match" className="size-full object-cover" referrerPolicy="no-referrer" />
              </motion.div>
              <motion.div 
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="size-24 rounded-full border-4 border-white overflow-hidden shadow-2xl"
              >
                <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1000&auto=format&fit=crop" alt="Me" className="size-full object-cover" referrerPolicy="no-referrer" />
              </motion.div>
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-rose p-2 rounded-full shadow-lg"
              >
                <Heart className="size-6 text-white fill-current" />
              </motion.div>
            </div>

            <div className="flex flex-col gap-4 w-full max-w-xs">
              <button 
                onClick={() => {
                  setIsMatch(false);
                  onMessage?.(currentProfile);
                }}
                className="bg-brand-rose text-brand-deep font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform cursor-pointer"
              >
                <MessageCircle className="size-5 fill-current" />
                Send a Message
              </button>
              <button 
                onClick={() => { setIsMatch(false); handleNext(); }}
                className="text-white font-bold py-4 rounded-2xl border border-white/20 hover:bg-white/10 transition-colors active:scale-95 transition-transform"
              >
                Keep Swiping
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isBoosting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-brand-rose/20 backdrop-blur-[2px]"
          >
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 1.2, 1], opacity: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="bg-brand-rose p-6 rounded-full shadow-2xl shadow-brand-rose/50">
                <Zap className="size-16 text-white fill-current animate-pulse" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-brand-deep italic">Profile Boosted!</h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSuperLiking && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -100 }}
            className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center"
          >
            <Star className="size-48 text-blue-400 fill-current drop-shadow-[0_0_30px_rgba(96,165,250,0.8)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Stack Effect */}
      <div className="absolute top-8 h-[85%] w-[85%] rotate-[-2deg] rounded-2xl bg-brand-rose/20 opacity-40 shadow-sm"></div>
      
      {/* Main Card */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={currentProfile.id}
          initial={{ x: 300, opacity: 0, rotate: 10 }}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          exit={{ x: -300, opacity: 0, rotate: -10 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="relative z-10 h-full w-full overflow-hidden rounded-2xl bg-cover bg-center shadow-xl"
          style={{ backgroundImage: `url('${currentProfile.imageUrl}')` }}
        >
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>
          
          {/* Info Box (Glassmorphism) */}
          <div className="bg-glass absolute bottom-6 left-4 right-4 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">{currentProfile.name}, {currentProfile.age}</h2>
                <div className="mt-1 flex items-center gap-1 text-sm opacity-90">
                  <MapPin className="size-4" />
                  <span>{currentProfile.distance} away</span>
                </div>
              </div>
              <div 
                onClick={() => setShowDetails(true)}
                className="rounded-full bg-white/20 p-2 cursor-pointer hover:bg-white/30 transition-colors" 
                aria-label="View profile details"
              >
                <Info className="size-5 text-white" />
              </div>
            </div>
            <p className="mt-3 line-clamp-2 text-sm font-light leading-relaxed opacity-90">
              {currentProfile.bio}
            </p>
          </div>

          {/* Tags */}
          <div className="absolute left-4 top-4 flex flex-col gap-2">
            <span className="rounded-full bg-brand-wine/60 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md w-fit">
              {currentIndex % 3 === 0 ? 'New Member' : 'Active Now'}
            </span>
            <button 
              onClick={handleAiInsight}
              disabled={isAnalyzing}
              className="rounded-full bg-brand-rose/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-deep backdrop-blur-md flex items-center gap-1 hover:bg-brand-rose transition-colors w-fit"
            >
              {isAnalyzing ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
              AI Insight
            </button>
          </div>

          <AnimatePresence>
            {aiInsight && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute top-20 left-4 right-4 bg-brand-rose/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20 z-20"
              >
                <div className="flex justify-between items-start gap-2">
                  <p className="text-xs font-medium text-brand-deep italic leading-relaxed">
                    "{aiInsight}"
                  </p>
                  <button 
                    onClick={() => setAiInsight(null)}
                    className="text-brand-deep/50 hover:text-brand-deep"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <button 
                  onClick={() => speakText(aiInsight)}
                  className="mt-2 text-brand-deep/60 hover:text-brand-deep transition-colors"
                >
                  <Volume2 className="size-3" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Profile Details Modal */}
      <AnimatePresence>
        {showDetails && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 z-[110] bg-white overflow-y-auto"
          >
            <div className="relative h-96 w-full">
              <img src={currentProfile.imageUrl} alt={currentProfile.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              <button 
                onClick={() => setShowDetails(false)}
                className="absolute top-4 right-4 bg-black/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-black/40 cursor-pointer"
              >
                <X className="size-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-3xl font-bold text-stone-900">{currentProfile.name}, {currentProfile.age}</h2>
                  <p className="text-brand-rose font-bold">{currentProfile.role}</p>
                </div>
                <div className="flex items-center gap-1 text-stone-500">
                  <MapPin className="size-4" />
                  <span>{currentProfile.distance} away</span>
                </div>
              </div>
              
              <div className="mb-8">
                <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">About</h3>
                <p className="text-stone-600 leading-relaxed">{currentProfile.bio}</p>
              </div>

              <div className="mb-8">
                <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {currentProfile.interests.map(interest => (
                    <span key={interest} className="px-4 py-2 bg-stone-50 rounded-full text-sm text-stone-700 font-medium">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => {
                  setShowDetails(false);
                  setIsMatch(true);
                }}
                className="w-full bg-brand-wine text-white font-bold py-4 rounded-2xl shadow-xl active:scale-95 transition-transform cursor-pointer"
              >
                Like {currentProfile.name}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-6 pb-4 pt-8">
        <button 
          onClick={handleUndo}
          aria-label="Undo last swipe"
          disabled={currentIndex === 0}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-orange-400 shadow-lg transition-transform active:scale-90 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <RotateCcw className="size-6" />
        </button>
        <button 
          onClick={handleNext}
          aria-label="Pass"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-gray-400 shadow-xl transition-transform active:scale-90 cursor-pointer"
        >
          <X className="size-8" />
        </button>
        <button 
          onClick={handleLike}
          aria-label="Like"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-wine text-white shadow-xl shadow-brand-wine/20 transition-transform active:scale-90 cursor-pointer"
        >
          <Heart className="size-8 fill-current" />
        </button>
        <button 
          onClick={handleSuperLike}
          aria-label="Super like"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-blue-400 shadow-lg transition-transform active:scale-90 cursor-pointer"
        >
          <Star className="size-6 fill-current" />
        </button>
        <button 
          onClick={handleBoost}
          aria-label="Boost profile"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary shadow-lg transition-transform active:scale-90 cursor-pointer"
        >
          <Zap className="size-6 fill-current" />
        </button>
      </div>
    </div>
  );
};
