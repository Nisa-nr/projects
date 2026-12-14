import React from 'react';

interface CheriBebeLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark' | 'burgundy';
  showText?: boolean;
}

export const CheriBebeLogo: React.FC<CheriBebeLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'burgundy',
  showText = true,
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Logo: yapraklı, gülümseyen kiraz */}
      <div 
        className={`${iconSizes[size]} relative flex items-center justify-center rounded-2xl transition-transform hover:scale-105 select-none`}
        style={{
          background: variant === 'light' 
            ? 'white' 
            : variant === 'burgundy' 
              ? 'linear-gradient(135deg, #65001E 0%, #8b0029 100%)' 
              : '#FFBACF',
          boxShadow: variant === 'burgundy' 
            ? '0 8px 16px -4px rgba(101, 0, 30, 0.35)' 
            : '0 4px 12px rgba(255, 186, 207, 0.5)',
        }}
      >
        <svg viewBox="0 0 100 100" className="w-4/5 h-4/5">
          {/* Sap ve yaprak */}
          <path
            d="M 50,28 C 48,15 62,10 74,12 C 70,22 60,26 50,28 Z"
            fill="#B05D76"
          />
          <path
            d="M 48,27 Q 44,14 36,10"
            stroke="#65001E"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Kirazın gövdesi */}
          <ellipse
            cx="50"
            cy="58"
            rx="36"
            ry="33"
            fill={variant === 'burgundy' ? '#FFFFFF' : '#65001E'}
          />
          {/* Kapalı, gülen gözler */}
          <path
            d="M 31,58 Q 38,49 45,58"
            stroke={variant === 'burgundy' ? '#65001E' : '#FFFFFF'}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 55,58 Q 62,49 69,58"
            stroke={variant === 'burgundy' ? '#65001E' : '#FFFFFF'}
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Ağız */}
          <path
            d="M 43,72 Q 49,80 55,72"
            stroke={variant === 'burgundy' ? '#65001E' : '#FFFFFF'}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Pembe yanaklar */}
          <circle cx="30" cy="65" r="4" fill="#FFBACF" opacity="0.9" />
          <circle cx="68" cy="65" r="4" fill="#FFBACF" opacity="0.9" />
        </svg>
      </div>

      {/* Yazı kısmı (Fredoka fontu, büyük harf) */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span 
            className={`font-bubbly font-black tracking-tight ${textSizes[size]}`}
            style={{
              color: variant === 'light' ? '#FFFFFF' : '#65001E',
              letterSpacing: '-0.02em',
              textShadow: variant === 'light' ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
            }}
          >
            CHERİ<span style={{ color: variant === 'light' ? '#FFBACF' : '#B05D76' }}>BEBE</span>
          </span>
          <span 
            className="text-[10px] font-bold tracking-widest uppercase mt-0.5"
            style={{ color: variant === 'light' ? 'rgba(255,255,255,0.85)' : '#B05D76' }}
          >
            Bebek & Çocuk Butik 🍒
          </span>
        </div>
      )}
    </div>
  );
};
