import React from 'react';
import { Flame, Sparkles, Heart, Shield, ArrowRight, MessageCircle, Share2 } from 'lucide-react';
import { MOCK_PROFILES } from '../constants';

interface LandingPageProps {
  onSignUp?: () => void;
  onLearnMore?: () => void;
  onViewAll?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSignUp, onLearnMore, onViewAll }) => {
  return (
    <div className="font-sans antialiased text-white bg-brand-wine overflow-y-auto h-full">
      {/* Hero Section */}
      <section className="p-6">
        <div 
          className="flex min-h-[600px] flex-col gap-6 rounded-3xl items-center justify-center p-6 text-center shadow-2xl relative overflow-hidden"
          style={{ 
            backgroundImage: `linear-gradient(rgba(36, 15, 27, 0.6), rgba(36, 15, 27, 0.9)), url("https://images.unsplash.com/photo-1516589174462-c711f1f5e80c?q=80&w=1000&auto=format&fit=crop")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="flex flex-col gap-4 max-w-2xl relative z-10">
            <span className="text-brand-rose uppercase tracking-widest text-xs font-bold bg-brand-wine/40 backdrop-blur-sm self-center px-4 py-1 rounded-full border border-brand-blush/20">Elegance meets Connection</span>
            <h1 className="text-white text-5xl font-black leading-tight tracking-tight md:text-7xl font-serif italic">
              Find Your Eternal Flame
            </h1>
            <h2 className="text-brand-blush text-lg font-normal leading-relaxed md:text-xl max-w-lg mx-auto">
              Experience a modern, elegant approach to meaningful connections. Soft luxury meets heartfelt romance.
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-4 relative z-10">
            <button 
              onClick={onSignUp}
              aria-label="Sign up for free"
              className="flex min-w-[200px] cursor-pointer items-center justify-center rounded-xl h-14 px-8 bg-brand-rose text-brand-deep text-base font-bold shadow-lg hover:scale-105 transition-transform"
            >
              Sign Up Free
            </button>
            <button 
              onClick={onLearnMore}
              aria-label="Learn more about Spark"
              className="flex min-w-[200px] cursor-pointer items-center justify-center rounded-xl h-14 px-8 bg-white/10 backdrop-blur-md border border-white/20 text-white text-base font-bold hover:bg-white/20 transition-all"
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="flex flex-col gap-12 px-6 py-20 bg-brand-wine">
        <div className="flex flex-col gap-4 text-center items-center">
          <h2 className="text-white tracking-tight text-4xl font-bold leading-tight md:text-5xl font-serif">
            Why Spark?
          </h2>
          <div className="w-20 h-1 bg-brand-rose rounded-full"></div>
          <p className="text-brand-blush text-lg font-normal leading-normal max-w-[600px]">Designed for those who appreciate the finer details of dating and the art of modern courtship.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto w-full">
          <div className="flex flex-col gap-6 rounded-2xl border border-brand-blush/20 bg-white/5 backdrop-blur-sm p-8 hover:border-brand-rose transition-colors group">
            <Sparkles className="size-8 text-brand-rose group-hover:scale-110 transition-transform" />
            <div className="flex flex-col gap-2">
              <h3 className="text-white text-xl font-bold font-serif">Curated Matches</h3>
              <p className="text-brand-blush text-base font-normal leading-relaxed">We prioritize quality over quantity. Our algorithm understands the nuances of personality and lifestyle.</p>
            </div>
          </div>
          <div className="flex flex-col gap-6 rounded-2xl border border-brand-blush/20 bg-white/5 backdrop-blur-sm p-8 hover:border-brand-rose transition-colors group">
            <Heart className="size-8 text-brand-rose group-hover:scale-110 transition-transform" />
            <div className="flex flex-col gap-2">
              <h3 className="text-white text-xl font-bold font-serif">Elegant Interface</h3>
              <p className="text-brand-blush text-base font-normal leading-relaxed">A beautiful space for beautiful people. Navigate effortlessly through a UI designed for calmness and focus.</p>
            </div>
          </div>
          <div className="flex flex-col gap-6 rounded-2xl border border-brand-blush/20 bg-white/5 backdrop-blur-sm p-8 hover:border-brand-rose transition-colors group">
            <Shield className="size-8 text-brand-rose group-hover:scale-110 transition-transform" />
            <div className="flex flex-col gap-2">
              <h3 className="text-white text-xl font-bold font-serif">Secure Privacy</h3>
              <p className="text-brand-blush text-base font-normal leading-relaxed">Your safety is our top priority. High-end encryption and verified profiles ensure a secure environment.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Members */}
      <section className="p-6 md:py-20 bg-brand-deep">
        <div className="max-w-6xl mx-auto flex flex-col gap-10">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-white text-3xl font-bold font-serif italic">Members nearby</h2>
              <p className="text-brand-blush">People looking for meaningful connections right now.</p>
            </div>
            <button 
              onClick={onViewAll}
              className="text-brand-rose font-bold flex items-center gap-1 group"
            >
              View All <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {MOCK_PROFILES.slice(0, 4).map(profile => (
              <div key={profile.id} className="group relative overflow-hidden rounded-2xl aspect-[3/4] shadow-xl border border-brand-blush/10">
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ 
                    backgroundImage: `linear-gradient(0deg, rgba(36, 15, 27, 0.8) 0%, transparent 50%), url("${profile.imageUrl}")` 
                  }}
                />
                <div className="absolute bottom-0 left-0 p-5 w-full">
                  <p className="text-white text-lg font-bold font-serif">{profile.name}, {profile.age}</p>
                  <p className="text-brand-rose text-xs font-medium uppercase tracking-tighter">{profile.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-wine border-t border-brand-blush/10 py-12 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Flame className="size-6 text-brand-rose" />
              <span className="text-white text-xl font-bold font-serif italic">Spark</span>
            </div>
            <p className="text-brand-blush text-sm leading-relaxed">The premier destination for sophisticated dating. Curated connections in an elegant atmosphere.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">Discover</h4>
            <ul className="text-brand-blush text-sm flex flex-col gap-2">
              <li onClick={onSignUp} className="hover:text-brand-rose cursor-pointer transition-colors">Premium</li>
              <li onClick={onSignUp} className="hover:text-brand-rose cursor-pointer transition-colors">Matchmaking</li>
              <li onClick={onSignUp} className="hover:text-brand-rose cursor-pointer transition-colors">Spark Events</li>
              <li onClick={onSignUp} className="hover:text-brand-rose cursor-pointer transition-colors">Gift Cards</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">Support</h4>
            <ul className="text-brand-blush text-sm flex flex-col gap-2">
              <li onClick={() => alert('Safety Center')} className="hover:text-brand-rose cursor-pointer transition-colors">Safety Center</li>
              <li onClick={() => alert('Help Center')} className="hover:text-brand-rose cursor-pointer transition-colors">Help Center</li>
              <li onClick={() => alert('Privacy Policy')} className="hover:text-brand-rose cursor-pointer transition-colors">Privacy Policy</li>
              <li onClick={() => alert('Terms of Service')} className="hover:text-brand-rose cursor-pointer transition-colors">Terms of Service</li>
            </ul>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Stay Connected</h4>
            <div className="flex gap-4">
              <div 
                onClick={() => alert('Opening Instagram...')}
                className="w-10 h-10 rounded-full border border-brand-blush/20 flex items-center justify-center text-brand-rose hover:bg-brand-rose hover:text-brand-wine transition-colors cursor-pointer" 
                aria-label="Follow us on Instagram"
              >
                <Heart className="size-4" />
              </div>
              <div 
                onClick={() => alert('Sharing Spark...')}
                className="w-10 h-10 rounded-full border border-brand-blush/20 flex items-center justify-center text-brand-rose hover:bg-brand-rose hover:text-brand-wine transition-colors cursor-pointer" 
                aria-label="Share Spark"
              >
                <Share2 className="size-4" />
              </div>
              <div 
                onClick={() => alert('Opening Support Chat...')}
                className="w-10 h-10 rounded-full border border-brand-blush/20 flex items-center justify-center text-brand-rose hover:bg-brand-rose hover:text-brand-wine transition-colors cursor-pointer" 
                aria-label="Contact support"
              >
                <MessageCircle className="size-4" />
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-brand-blush/10 text-center">
          <p className="text-brand-blush/60 text-xs">© 2024 Spark Dating Platform. Built for Eternal Connections.</p>
        </div>
      </footer>
    </div>
  );
};
