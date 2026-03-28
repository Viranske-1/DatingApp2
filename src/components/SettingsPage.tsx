import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Shield, 
  Eye, 
  Globe, 
  HelpCircle, 
  LogOut, 
  ChevronRight,
  CreditCard,
  UserPlus
} from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsItemProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onClick?: () => void;
  destructive?: boolean;
}

const SettingsItem: React.FC<SettingsItemProps> = ({ icon, label, value, onClick, destructive }) => (
  <button 
    onClick={onClick}
    aria-label={value ? `${label}, current value: ${value}` : label}
    className="flex w-full items-center justify-between py-4 px-6 hover:bg-stone-50 transition-colors active:bg-stone-100"
  >
    <div className="flex items-center gap-4">
      <div className={cn(
        "flex size-10 items-center justify-center rounded-xl",
        destructive ? "bg-red-50 text-red-500" : "bg-stone-100 text-stone-600"
      )}>
        {icon}
      </div>
      <span className={cn(
        "font-medium",
        destructive ? "text-red-500" : "text-stone-900"
      )}>
        {label}
      </span>
    </div>
    <div className="flex items-center gap-2">
      {value && <span className="text-sm text-stone-400">{value}</span>}
      <ChevronRight className={cn("size-5", destructive ? "text-red-300" : "text-stone-300")} />
    </div>
  </button>
);

export const SettingsPage: React.FC<{ onBack: () => void; onLogout?: () => void }> = ({ onBack, onLogout }) => {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleSettingClick = (label: string) => {
    // Mock setting change
    console.log(`Setting changed: ${label}`);
  };

  const handleUpgrade = () => {
    setIsUpgrading(true);
    setTimeout(() => {
      setIsUpgrading(false);
      alert('Welcome to Spark Gold! ✨');
    }, 1500);
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    onLogout?.();
    onBack();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex flex-col h-full bg-white"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white/80 px-6 py-4 backdrop-blur-md">
        <button onClick={onBack} aria-label="Cancel and go back" className="text-sm font-semibold text-stone-600 cursor-pointer">Cancel</button>
        <h1 className="font-serif text-xl font-bold text-stone-900">Settings</h1>
        <button onClick={onBack} aria-label="Save and close settings" className="text-sm font-semibold text-brand-rose-dark cursor-pointer">Done</button>
      </header>

      <div className="flex-1 overflow-y-auto pb-10">
        <div className="p-6">
          <div className="rounded-3xl bg-gradient-to-br from-brand-wine to-brand-deep p-6 text-white shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <Sparkles className="size-8 text-brand-rose" />
              <span className="rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">Premium</span>
            </div>
            <h2 className="text-xl font-serif font-bold mb-1">Spark Gold</h2>
            <p className="text-brand-blush/80 text-sm mb-4">See who likes you and get unlimited swipes.</p>
            <button 
              onClick={handleUpgrade}
              disabled={isUpgrading}
              className="w-full cursor-pointer rounded-xl bg-white py-3 text-sm font-bold text-brand-deep shadow-lg active:scale-95 transition-transform disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isUpgrading ? (
                <>
                  <div className="size-4 border-2 border-brand-deep/30 border-t-brand-deep rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                'Upgrade Now'
              )}
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <section>
            <h3 className="px-6 text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Account Settings</h3>
            <div className="border-y border-stone-100 divide-y divide-stone-100">
              <SettingsItem icon={<CreditCard className="size-5" />} label="Subscription" value="Free Plan" onClick={() => handleSettingClick('Subscription')} />
              <SettingsItem icon={<Bell className="size-5" />} label="Notifications" value="On" onClick={() => handleSettingClick('Notifications')} />
              <SettingsItem icon={<Shield className="size-5" />} label="Privacy & Safety" onClick={() => handleSettingClick('Privacy & Safety')} />
            </div>
          </section>

          <section>
            <h3 className="px-6 text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Discovery</h3>
            <div className="border-y border-stone-100 divide-y divide-stone-100">
              <SettingsItem icon={<Globe className="size-5" />} label="Location" value="New York, NY" onClick={() => handleSettingClick('Location')} />
              <SettingsItem icon={<Eye className="size-5" />} label="Show Me" value="Women" onClick={() => handleSettingClick('Show Me')} />
              <SettingsItem icon={<UserPlus className="size-5" />} label="Global Mode" value="Off" onClick={() => handleSettingClick('Global Mode')} />
            </div>
          </section>

          <section>
            <h3 className="px-6 text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Support</h3>
            <div className="border-y border-stone-100 divide-y divide-stone-100">
              <SettingsItem icon={<HelpCircle className="size-5" />} label="Help Center" onClick={() => handleSettingClick('Help Center')} />
              <SettingsItem icon={<Shield className="size-5" />} label="Terms of Service" onClick={() => handleSettingClick('Terms of Service')} />
              <SettingsItem icon={<Shield className="size-5" />} label="Privacy Policy" onClick={() => handleSettingClick('Privacy Policy')} />
            </div>
          </section>

          <section className="pb-10">
            <div className="border-y border-stone-100">
              <SettingsItem icon={<LogOut className="size-5" />} label="Logout" destructive onClick={handleLogout} />
            </div>
            <p className="mt-6 text-center text-[10px] font-medium text-stone-300 uppercase tracking-widest">Version 1.0.4 (2026)</p>
          </section>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-[32px] p-8 w-full max-w-xs text-center shadow-2xl"
            >
              <div className="size-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
                <LogOut className="size-8" />
              </div>
              <h3 className="text-xl font-serif font-bold text-stone-900 mb-2">Logout?</h3>
              <p className="text-stone-500 text-sm mb-8">Are you sure you want to logout of Spark?</p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmLogout}
                  className="w-full bg-red-500 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-500/20 active:scale-95 transition-transform cursor-pointer"
                >
                  Yes, Logout
                </button>
                <button 
                  onClick={() => setShowLogoutConfirm(false)}
                  className="w-full bg-stone-100 text-stone-600 font-bold py-4 rounded-2xl active:scale-95 transition-transform cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Sparkles: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" />
  </svg>
);
