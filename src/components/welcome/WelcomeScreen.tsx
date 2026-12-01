import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MascotLogo } from '../common/MascotLogo.tsx';

interface WelcomeScreenProps {
  onComplete: () => void;
  duration?: number; // seconds
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onComplete,
  duration = 2.8,
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const totalMs = duration * 1000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);

      if (elapsed >= totalMs) {
        clearInterval(interval);
        setTimeout(onComplete, 200);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [duration, onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#dc2626] via-[#b91c1c] to-[#7f1d1d] text-white select-none"
      >
        {/* Subtle radial ambient glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />

        {/* Skip button top right */}
        <div className="relative z-10 flex justify-end p-6">
          <button
            onClick={onComplete}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-rose-100 hover:text-white bg-black/20 hover:bg-black/35 backdrop-blur-md transition-all cursor-pointer"
          >
            Skip Intro →
          </button>
        </div>

        {/* Main Brand & Mascot Hero Center */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6">
          {/* Animated Mascot */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative mb-6"
          >
            <div className="w-28 h-28 md:w-36 md:h-36 relative flex items-center justify-center drop-shadow-2xl">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Bag Body */}
                <path
                  d="M20 32C20 28.6863 22.6863 26 26 26H74C77.3137 26 80 28.6863 80 32L86 86C86 90.4183 82.4183 94 78 94H22C17.5817 94 14 90.4183 14 86L20 32Z"
                  fill="#FFFFFF"
                />
                {/* Handles */}
                <path
                  d="M34 32V20C34 11.1634 41.1634 4 50 4C58.8366 4 66 11.1634 66 20V32"
                  stroke="#DC2626"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* Handle interior shine */}
                <path
                  d="M38 30V21C38 14.3726 43.3726 9 50 9C56.6274 9 62 14.3726 62 21V30"
                  stroke="#FEE2E2"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Eyes */}
                <circle cx="36" cy="54" r="5" fill="#DC2626" />
                <circle cx="64" cy="54" r="5" fill="#DC2626" />
                {/* Sparkles */}
                <circle cx="38" cy="52" r="1.8" fill="#FFFFFF" />
                <circle cx="66" cy="52" r="1.8" fill="#FFFFFF" />
                {/* Cheeks */}
                <ellipse cx="28" cy="62" rx="4.5" ry="2.5" fill="#FDA4AF" opacity="0.85" />
                <ellipse cx="72" cy="62" rx="4.5" ry="2.5" fill="#FDA4AF" opacity="0.85" />
                {/* Happy Mouth */}
                <path
                  d="M38 64C38 64 43 74 50 74C57 74 62 64 62 64"
                  stroke="#DC2626"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            {/* Subtle floating halo ring */}
            <div className="absolute -inset-3 rounded-full bg-white/10 blur-xl -z-10 animate-pulse-slow" />
          </motion.div>

          {/* Devanagari Brand Title */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white drop-shadow-md mb-1"
          >
            खोजौँ नेपाल
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-sm sm:text-base font-extrabold tracking-widest text-amber-300 uppercase mb-3"
          >
            KHOJAU NEPAL
          </motion.p>

          {/* Slogan in Nepali & English */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="space-y-1"
          >
            <p className="text-xl md:text-2xl font-bold text-rose-100 tracking-wide">
              खोजौँ, रोजौँ, बचाऔँ!
            </p>
            <p className="text-sm md:text-base font-medium text-rose-200/90 tracking-wider">
              Find it. Choose it. Save more.
            </p>
          </motion.div>
        </div>

        {/* Footer Area with Nepal Temple Silhouette & Progress Bar */}
        <div className="relative z-10 w-full flex flex-col items-center pb-8 pt-4">
          {/* Kathmandu Pagoda Temples Silhouette SVG */}
          <div className="w-full max-w-2xl px-4 mb-5 opacity-40">
            <svg
              viewBox="0 0 800 120"
              className="w-full h-auto text-amber-950 fill-current"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Pagoda temple layers */}
              <path d="M400 10 L405 25 L395 25 Z" />
              <path d="M385 25 L415 25 L425 40 L375 40 Z" />
              <path d="M365 40 L435 40 L445 60 L355 60 Z" />
              <path d="M340 60 L460 60 L475 85 L325 85 Z" />
              <path d="M305 85 L495 85 L510 120 L290 120 Z" />
              {/* Swayambhunath Stupa Dome on Left */}
              <path d="M180 60 C180 35 220 35 220 60 L240 120 L160 120 Z" />
              <path d="M198 35 L202 35 L200 15 Z" />
              {/* Hill silhouettes & right stupa */}
              <path d="M0 120 Q120 70 260 120 Q500 65 650 120 Q720 90 800 120 Z" />
              <path d="M620 50 L640 50 L630 25 Z" />
              <path d="M605 50 L655 50 L665 80 L595 80 Z" />
              <path d="M580 80 L680 80 L695 120 L565 120 Z" />
            </svg>
          </div>

          {/* Progress bar pill */}
          <div className="w-48 h-1.5 bg-black/25 rounded-full overflow-hidden mb-3">
            <motion.div
              className="h-full bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>

          {/* Trust Statement */}
          <p className="text-xs md:text-sm font-medium text-orange-100 flex items-center gap-1.5">
            <span>Your Trusted Online Shopping Partner in Nepal</span>
            <span className="text-base">🇳🇵</span>
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
