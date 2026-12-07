import React, { useState } from 'react';
import type { Language } from '../types/portal';
import { resolveAssetUrl } from '../utils/assetUrl';

interface AcademyEmblemProps {
  lang: Language;
  className?: string;
}

const OFFICIAL_LOGO_SRC = '/assets/aistudio/logo_db672449.png';

export const AcademyEmblem: React.FC<AcademyEmblemProps> = ({
  lang,
  className = 'h-11 w-11',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const label =
    lang === 'ar'
      ? 'شعار أكاديمية المهن الرقمية الفداء مرس السلطان — المبادرة الوطنية للتنمية البشرية ومؤسسة إبداع'
      : 'Emblème officiel de l’Académie des Métiers Digitaux — El Fida Mers Sultan (INDH & Fondation Ibdaa)';

  if (!imgFailed) {
    return (
      <img
        src={resolveAssetUrl(OFFICIAL_LOGO_SRC)}
        alt={label}
        onError={() => setImgFailed(true)}
        className={`${className} rounded-full object-cover shadow-xs`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="60" cy="60" r="57" fill="#1B2775" stroke="#F2BE22" strokeWidth="4" />
      <g opacity="0.28" stroke="#F2BE22" strokeWidth="1.2" fill="none">
        <rect x="31" y="31" width="58" height="58" rx="3" />
        <rect x="31" y="31" width="58" height="58" rx="3" transform="rotate(45 60 60)" />
      </g>
      <path
        d="M60 28C49.5 28 42 35.5 42 45C42 51.2 45.4 56.2 50 59.6C51.6 60.8 52.5 62.6 52.8 64.5H67.2C67.5 62.6 68.4 60.8 70 59.6C74.6 56.2 78 51.2 78 45C78 35.5 70.5 28 60 28Z"
        fill="#FFFFFF"
        stroke="#F2BE22"
        strokeWidth="2"
      />
      <circle cx="60" cy="44" r="4" fill="#1B2775" />
      <rect x="53.5" y="66" width="13" height="3.5" rx="1.75" fill="#F2BE22" />
    </svg>
  );
};
