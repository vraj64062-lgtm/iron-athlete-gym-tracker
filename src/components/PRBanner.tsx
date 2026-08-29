import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Trophy, Flame, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PRBannerProps {
  prData: {
    exerciseName: string;
    type: 'maxWeight' | 'maxReps' | 'maxVolume';
    oldValue: number;
    newValue: number;
    unit: string;
  } | null;
  onClose: () => void;
}

export const PRBanner: React.FC<PRBannerProps> = ({ prData, onClose }) => {
  useEffect(() => {
    if (prData) {
      // Fire celebratory particle burst
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF3B30', '#FF9500', '#FFCC00', '#39FF14']
        });
      } catch (err) {
        console.error("Confetti error:", err);
      }
    }
  }, [prData]);

  if (!prData) return null;

  const getLabel = () => {
    switch (prData.type) {
      case 'maxWeight': return 'MAX WEIGHT PR';
      case 'maxReps': return 'MAX REPS PR';
      case 'maxVolume': return 'TOTAL VOLUME PR';
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 20 }}
          className="relative w-full max-w-md p-6 glass-card-orange border-2 border-[#FF6B00] shadow-[0_0_50px_rgba(255,107,0,0.5)] text-center overflow-hidden"
        >
          {/* Carbon texture accent background */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#FF6B00_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/50 hover:text-white p-1"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="flex justify-center items-center gap-2 mb-2 text-[#FF6B00]">
            <Flame className="w-8 h-8 animate-bounce text-[#FF6B00] fill-[#FF6B00]" />
            <Trophy className="w-10 h-10 text-[#FF6B00]" />
            <Flame className="w-8 h-8 animate-bounce text-[#FF6B00] fill-[#FF6B00]" />
          </div>

          <span className="inline-block px-4 py-1 text-xs font-anton tracking-widest uppercase bg-[#FF6B00] text-black skew-x-[-8deg] mb-3 shadow-[0_0_15px_rgba(255,107,0,0.5)]">
            <span className="skew-x-[8deg]">{getLabel()} 🔥</span>
          </span>

          <h2 className="text-3xl font-anton text-white tracking-wide uppercase mb-1">
            NEW RECORD SET!
          </h2>

          <p className="text-xl font-anton text-[#FF6B00] mb-4">
            {prData.exerciseName}
          </p>

          <div className="flex items-center justify-center gap-4 bg-black/80 p-4 border border-white/10 mb-6">
            <div>
              <p className="text-[10px] text-white/40 uppercase tracking-wider font-mono">PREVIOUS BEST</p>
              <p className="text-xl font-anton text-white/60">
                {prData.oldValue} {prData.unit}
              </p>
            </div>
            <div className="text-[#FF6B00] font-black text-xl">➔</div>
            <div>
              <p className="text-[10px] text-[#FF6B00] uppercase tracking-wider font-mono font-bold">NEW RECORD</p>
              <p className="text-4xl font-anton text-[#FF6B00] pr-glow">
                {prData.newValue} {prData.unit}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-[#FF6B00] hover:bg-[#ff7b1a] text-black font-anton text-base tracking-wider uppercase skew-x-[-8deg] shadow-[0_0_20px_rgba(255,107,0,0.5)] transition-all"
          >
            <span className="skew-x-[8deg]">KEEP CRUSHING IT 💪</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
