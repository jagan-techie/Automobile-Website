import { useState, useEffect } from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showTagline?: boolean;
  centered?: boolean;
}

/**
 * Reusable Royal Manoj Agencies brand lockup.
 * Automatically displays `settings.logoUrl` (uploaded via Admin Dashboard) or
 * `/images/logo.png` once placed in client/public/images/, falling back cleanly
 * to a brushed-steel geometric emblem crest until the logo file is added.
 */
export function BrandLogo({ size = 'md', showTagline = true, centered = false }: BrandLogoProps) {
  const { settings } = useSiteConfig();
  const [imgFailed, setImgFailed] = useState(false);

  const logoSrc = settings.logoUrl || '/images/logo.png';

  useEffect(() => {
    setImgFailed(false);
  }, [logoSrc]);

  const sizes = {
    sm: { box: 'h-9 w-9', title: 'text-[16px]', tag: 'text-[9px]', gap: 'gap-2.5' },
    md: { box: 'h-10 w-10 sm:h-11 sm:w-11', title: 'text-[18px] sm:text-[20px]', tag: 'text-[9.5px] sm:text-[10px]', gap: 'gap-3' },
    lg: { box: 'h-12 w-12', title: 'text-[22px]', tag: 'text-[10.5px]', gap: 'gap-3.5' },
    hero: { box: 'h-11 w-11', title: 'text-[20px] sm:text-[22px]', tag: 'text-[10px]', gap: 'gap-3' },
  }[size];

  const isRMA = (settings.businessName || '').toUpperCase().includes('ROYAL MANOJ');

  return (
    <div
      className={`inline-flex items-center ${sizes.gap} ${centered ? 'flex-col text-center' : ''}`}
    >
      {/* Logo Emblem Frame */}
      <div
        className={`relative ${sizes.box} shrink-0 overflow-hidden rounded-xl border border-[#E86D3F]/35 bg-gradient-to-br from-[#22252D] via-[#15171D] to-[#0D0E11] p-0.5 shadow-[0_6px_20px_-6px_rgba(217,90,43,0.45)]`}
      >
        {!imgFailed ? (
          <img
            src={logoSrc}
            alt={settings.businessName || 'Royal Manoj Agencies'}
            onError={() => setImgFailed(true)}
            className="h-full w-full rounded-[10px] object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-[10px] border border-white/[0.06] bg-gradient-to-br from-[#7C2D12]/35 to-[#0D131F]">
            {/* Classic brushed-steel & sapphire crest monogram */}
            <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
              <path
                d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
                stroke="url(#rma_grad)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <text
                x="18"
                y="22.5"
                textAnchor="middle"
                fill="#F1F5F9"
                fontSize="11.5"
                fontWeight="800"
                fontFamily="Plus Jakarta Sans, Inter, sans-serif"
                letterSpacing="-0.5"
              >
                RM
              </text>
              <defs>
                <linearGradient id="rma_grad" x1="5" y1="3" x2="31" y2="33" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F08C63" />
                  <stop offset="1" stopColor="#D95A2B" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        )}
      </div>

      {/* Stylish Clean Wordmark — no clunky hyperlink underline */}
      <div className={`flex flex-col leading-none ${centered ? 'items-center' : ''}`}>
        <div className={`font-display ${sizes.title} font-bold tracking-[-0.025em]`}>
          {isRMA ? (
            <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-white">Royal Manoj</span>
              <span className="font-semibold text-[#E86D3F]">Agencies</span>
            </span>
          ) : (
            <span className="text-white">{settings.businessName || 'Royal Manoj Agencies'}</span>
          )}
        </div>
        {showTagline && (
          <span
            className={`mt-1 ${sizes.tag} font-medium tracking-[0.03em] text-[#8E9BB0]`}
          >
            Commercial Vehicle Spare Parts
          </span>
        )}
      </div>
    </div>
  );
}
