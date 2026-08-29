import React from "react";
import { 
  Dumbbell, 
  Flame, 
  Calendar as CalendarIcon, 
  ClipboardList, 
  LineChart, 
  Ruler, 
  Bot, 
  User, 
  LogOut 
} from "lucide-react";
import { UserProfile } from "../types";

export type ActiveTab = 'calendar' | 'logger' | 'history' | 'measurements' | 'ai-report' | 'profile';

interface NavbarProps {
  userProfile: UserProfile | null;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  streak: { currentStreak: number; bestStreak: number };
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userProfile,
  activeTab,
  setActiveTab,
  streak,
  onOpenAuth,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0D0D0D] border-b border-white/10 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
        {/* Brand Title with Skewed Icon */}
        <div 
          onClick={() => setActiveTab('calendar')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 bg-[#FF6B00] flex items-center justify-center rounded-none transform skew-x-[-12deg] shadow-[0_0_20px_rgba(255,107,0,0.4)] group-hover:scale-105 transition-transform">
            <span className="text-black font-black text-2xl skew-x-[12deg] font-anton">M</span>
          </div>
          <div>
            <h1 className="font-anton text-2xl md:text-3xl tracking-wider text-white uppercase leading-none">
              METRO<span className="text-[#FF6B00]">GAINS</span>
            </h1>
            <p className="text-[9px] text-white/40 font-bold uppercase tracking-[0.2em] mt-0.5">
              IRON ATHLETE TRACKER
            </p>
          </div>
        </div>

        {/* Center Streak Badge & Motivational Pill */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-white/50 uppercase tracking-[0.2em] font-semibold">Current Streak</span>
            <div className="flex items-center gap-1.5 text-lg font-bold text-[#FF6B00] pr-glow font-anton">
              <Flame className="w-5 h-5 text-[#FF6B00] fill-[#FF6B00] animate-pulse" />
              <span>{streak.currentStreak} DAYS 🔥</span>
              <span className="text-white/30 text-[10px] font-sans font-normal ml-1">(BEST: {streak.bestStreak})</span>
            </div>
          </div>

          <div className="h-8 w-px bg-white/10 mx-2" />

          <div className="text-[11px] font-black text-[#FF6B00] tracking-widest bg-[#FF6B00]/10 border border-[#FF6B00]/30 px-3 py-1 uppercase transform skew-x-[-6deg]">
            <span className="inline-block skew-x-[6deg]">DON'T SKIP LEG DAY ⚡</span>
          </div>
        </div>

        {/* Right User Actions */}
        <div className="flex items-center gap-3">
          {userProfile ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2 px-3 py-1.5 border text-xs font-bold transition-all ${
                  activeTab === 'profile'
                    ? 'bg-[#FF6B00] border-[#FF6B00] text-black shadow-[0_0_15px_rgba(255,107,0,0.5)] font-anton uppercase'
                    : 'bg-white/5 border-white/10 text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <User className="w-4 h-4 text-[#FF6B00]" />
                <span className="hidden sm:inline uppercase tracking-wider">{userProfile.name}</span>
                <span className="px-1.5 py-0.5 bg-black/50 text-[10px] text-[#FF6B00] font-mono border border-[#FF6B00]/30">
                  {userProfile.unitPreference.toUpperCase()}
                </span>
              </button>

              <button
                onClick={onSignOut}
                title="Sign Out"
                className="p-2 text-white/40 hover:text-[#FF6B00] bg-white/5 border border-white/10 hover:border-[#FF6B00]/40 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 bg-[#FF6B00] hover:bg-[#ff7b1a] text-black font-anton text-sm uppercase tracking-wider skew-x-[-8deg] shadow-[0_0_20px_rgba(255,107,0,0.3)] transition-transform hover:scale-105 active:scale-95"
            >
              <span className="inline-block skew-x-[8deg]">SIGN IN / JOIN</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <nav className="max-w-7xl mx-auto px-4 overflow-x-auto border-t border-white/10 no-scrollbar">
        <div className="flex items-center justify-between min-w-max md:justify-center md:gap-3 py-2">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'calendar'
                ? 'bg-[#FF6B00] text-black font-anton text-sm shadow-[0_0_15px_rgba(255,107,0,0.4)] transform skew-x-[-6deg]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span className={activeTab === 'calendar' ? 'skew-x-[6deg] inline-block' : ''}>CALENDAR</span>
          </button>

          <button
            onClick={() => setActiveTab('logger')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'logger'
                ? 'bg-[#FF6B00] text-black font-anton text-sm shadow-[0_0_15px_rgba(255,107,0,0.4)] transform skew-x-[-6deg]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span className={activeTab === 'logger' ? 'skew-x-[6deg] inline-block' : ''}>WORKOUT LOG</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'history'
                ? 'bg-[#FF6B00] text-black font-anton text-sm shadow-[0_0_15px_rgba(255,107,0,0.4)] transform skew-x-[-6deg]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <LineChart className="w-4 h-4" />
            <span className={activeTab === 'history' ? 'skew-x-[6deg] inline-block' : ''}>EXERCISE CHARTS</span>
          </button>

          <button
            onClick={() => setActiveTab('measurements')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'measurements'
                ? 'bg-[#FF6B00] text-black font-anton text-sm shadow-[0_0_15px_rgba(255,107,0,0.4)] transform skew-x-[-6deg]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Ruler className="w-4 h-4" />
            <span className={activeTab === 'measurements' ? 'skew-x-[6deg] inline-block' : ''}>BODY STATS</span>
          </button>

          <button
            onClick={() => setActiveTab('ai-report')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all ${
              activeTab === 'ai-report'
                ? 'bg-[#FF6B00] text-black font-anton text-sm shadow-[0_0_15px_rgba(255,107,0,0.4)] transform skew-x-[-6deg]'
                : 'text-[#FF6B00] hover:bg-[#FF6B00]/10 border border-[#FF6B00]/30'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span className={activeTab === 'ai-report' ? 'skew-x-[6deg] inline-block' : ''}>AI COACH REPORT</span>
          </button>
        </div>
      </nav>
    </header>
  );
};

