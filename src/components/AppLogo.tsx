import { useState } from 'react';

interface AppLogoProps {
  size?: number;
  className?: string;
}

export function AppLogo({ size = 36, className = '' }: AppLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className={`shrink-0 rounded-xl bg-[#17151D] flex items-center justify-center overflow-hidden ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" className="w-3/4 h-3/4" fill="none">
          <path d="M5 12C5 9.8 6.8 8 9 8H16L19 11.5H31C33.2 11.5 35 13.3 35 15.5V29C35 31.2 33.2 33 31 33H9C6.8 33 5 31.2 5 29V12Z" fill="#8252D8" />
          <rect x="11" y="13" width="18" height="14" rx="2" fill="#FFFFFF" />
          <path d="M18 25L27.5 15.5L30.5 18.5L21 28H18V25Z" fill="#B99AF5" stroke="#17151D" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src="/src/assets/images/agendapro_icon_1798253403635.jpg"
      alt="Ícone AgendaPro AI"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`shrink-0 rounded-xl object-cover select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
