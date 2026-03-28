import React, { useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FilterModal: React.FC<FilterModalProps> = ({ isOpen, onClose }) => {
  const [distance, setDistance] = useState(50);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Art', 'Travel']);
  const [ageRange, setAgeRange] = useState({ min: 22, max: 35 });
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = () => {
    setIsApplying(true);
    setTimeout(() => {
      setIsApplying(false);
      onClose();
    }, 800);
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest) 
        : [...prev, interest]
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
          />
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white rounded-t-[32px] z-[70] p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-serif text-2xl font-bold text-stone-900">Filters</h2>
              <button 
                onClick={onClose} 
                aria-label="Close filters"
                className="p-2 hover:bg-stone-50 rounded-full cursor-pointer"
              >
                <X className="size-6 text-stone-400" />
              </button>
            </div>

            <div className="space-y-8">
              {/* Distance Filter */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-stone-900 uppercase tracking-widest">Maximum Distance</h3>
                  <span className="text-brand-rose-dark font-bold">{distance} miles</span>
                </div>
                <input 
                  type="range" 
                  aria-label="Maximum distance"
                  className="w-full accent-brand-rose cursor-pointer" 
                  min="1" 
                  max="100" 
                  value={distance} 
                  onChange={(e) => setDistance(parseInt(e.target.value))}
                />
              </div>

              {/* Age Range */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-stone-900 uppercase tracking-widest">Age Range</h3>
                  <span className="text-brand-rose-dark font-bold">{ageRange.min} - {ageRange.max}</span>
                </div>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setAgeRange(prev => ({ ...prev, min: Math.max(18, prev.min - 1) }))}
                    className="flex-1 bg-stone-50 p-3 rounded-xl text-center font-bold text-stone-900 cursor-pointer hover:bg-stone-100 transition-colors"
                  >
                    {ageRange.min}
                  </button>
                  <button 
                    onClick={() => setAgeRange(prev => ({ ...prev, max: Math.min(100, prev.max + 1) }))}
                    className="flex-1 bg-stone-50 p-3 rounded-xl text-center font-bold text-stone-900 cursor-pointer hover:bg-stone-100 transition-colors"
                  >
                    {ageRange.max}
                  </button>
                </div>
              </div>

              {/* Interests */}
              <div>
                <h3 className="text-sm font-bold text-stone-900 uppercase tracking-widest mb-4">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {['Art', 'Travel', 'Music', 'Fitness', 'Cooking', 'Tech', 'Nature'].map(interest => (
                    <button 
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                        selectedInterests.includes(interest) 
                          ? 'bg-brand-rose border-brand-rose text-white' 
                          : 'bg-white border-stone-100 text-stone-500 hover:border-brand-rose/30'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={handleApply}
                disabled={isApplying}
                className="w-full bg-brand-rose text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-rose/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isApplying ? (
                  <>
                    <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Applying...
                  </>
                ) : (
                  'Apply Filters'
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
