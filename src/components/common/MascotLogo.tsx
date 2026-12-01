import React from 'react';

interface MascotLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  textColor?: 'white' | 'dark';
  className?: string;
}

export const MascotLogo: React.FC<MascotLogoProps> = ({
  size = 'md',
  showText = true,
  textColor = 'white',
  className = '',
}) => {
  const dimensions = {
    sm: { box: 'w-7 h-7', bag: 28, text: 'text-lg', sub: 'text-[9px]' },
    md: { box: 'w-9 h-9', bag: 36, text: 'text-xl', sub: 'text-[10px]' },
    lg: { box: 'w-14 h-14', bag: 56, text: 'text-3xl', sub: 'text-xs' },
    xl: { box: 'w-24 h-24', bag: 96, text: 'text-5xl', sub: 'text-sm' },
  }[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Smiling Shopping Bag Mascot SVG */}
      <div className={`relative ${dimensions.box} flex items-center justify-center shrink-0`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-sm transition-transform duration-300 hover:scale-105"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shopping Bag Body */}
          <path
            d="M20 32C20 28.6863 22.6863 26 26 26H74C77.3137 26 80 28.6863 80 32L86 86C86 90.4183 82.4183 94 78 94H22C17.5817 94 14 90.4183 14 86L20 32Z"
            fill="#FFFFFF"
          />
          {/* Bag Handle */}
          <path
            d="M34 32V20C34 11.1634 41.1634 4 50 4C58.8366 4 66 11.1634 66 20V32"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Inner Handle Accent */}
          <path
            d="M38 30V21C38 14.3726 43.3726 9 50 9C56.6274 9 62 14.3726 62 21V30"
            stroke="#FECACA"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Cute Eyes */}
          <circle cx="36" cy="54" r="5" fill="#DC2626" />
          <circle cx="64" cy="54" r="5" fill="#DC2626" />
          {/* Eye Sparkles */}
          <circle cx="38" cy="52" r="1.8" fill="#FFFFFF" />
          <circle cx="66" cy="52" r="1.8" fill="#FFFFFF" />
          {/* Rosy Cheeks */}
          <ellipse cx="28" cy="62" rx="4.5" ry="2.5" fill="#FCA5A5" opacity="0.8" />
          <ellipse cx="72" cy="62" rx="4.5" ry="2.5" fill="#FCA5A5" opacity="0.8" />
          {/* Big Happy Smile */}
          <path
            d="M38 64C38 64 43 74 50 74C57 74 62 64 62 64"
            stroke="#DC2626"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-black tracking-tight ${dimensions.text} ${
              textColor === 'white' ? 'text-white' : 'text-slate-900'
            }`}
          >
            खोजौँ नेपाल
          </span>
          <span
            className={`font-extrabold tracking-wider uppercase ${dimensions.sub} ${
              textColor === 'white' ? 'text-red-100' : 'text-red-600'
            }`}
          >
            KHOJAU NEPAL
          </span>
        </div>
      )}
    </div>
  );
};
