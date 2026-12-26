import React, { useState } from 'react';

/**
 * Muestra el logotipo OFICIAL de GeoAlerta desde /public/brand/ sin modificarlo.
 * Si el archivo no existe o falla al cargar, muestra únicamente el nombre en texto.
 */
const CANDIDATES = {
  light: ['/brand/geoalerta-logo.jpeg', '/brand/geoalerta-logo.svg', '/brand/geoalerta-logo.png'],
  inverse: ['/brand/geoalerta-logo.jpeg', '/brand/geoalerta-logo-inverse.svg', '/brand/geoalerta-logo-inverse.png', '/brand/geoalerta-logo.svg', '/brand/geoalerta-logo.png']
};

export const BrandLogo: React.FC<{ variant?: 'light' | 'inverse'; className?: string; showSlogan?: boolean }> = ({ variant = 'light', className = 'h-9', showSlogan }) => {
  const list = CANDIDATES[variant];
  const [idx, setIdx] = useState(0);
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');

  if (idx < list.length) {
    const src = list[idx];
    const isLightRaster = src.endsWith('.jpeg') || src.endsWith('.jpg');
    const img = (
      <img
        src={base + src}
        alt="GeoAlerta — Información territorial para actuar a tiempo"
        className={`${className} w-auto object-contain rounded`}
        onError={() => setIdx((i) => i + 1)}
      />
    );
    if (variant === 'inverse' && isLightRaster) {
      return (
        <span className="inline-flex items-center rounded-lg bg-[#FCF6E8] px-2.5 py-1.5 shadow-sm w-fit">
          {img}
        </span>
      );
    }
    return img;
  }
  return (
    <span className="inline-flex flex-col leading-none" aria-label="GeoAlerta">
      <span className={`font-extrabold tracking-tight text-lg ${variant === 'inverse' ? 'text-white' : 'text-navy-900'}`}>GeoAlerta</span>
      {showSlogan && <span className={`text-[10px] mt-1 ${variant === 'inverse' ? 'text-navy-200' : 'text-ink-500'}`}>Información territorial para actuar a tiempo.</span>}
    </span>
  );
};
