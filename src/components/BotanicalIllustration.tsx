import React, { useState } from 'react';

export type IllustrationVariant =
  | 'sleeping-cat'
  | 'mascot-cat'
  | 'empty-sanctuary'
  | 'corner-plant';

const ILLUSTRATION_PATHS: Record<IllustrationVariant, { src: string; defaultAlt: string }> = {
  'sleeping-cat': {
    src: '/src/assets/images/cat_sleeping_botanical_1796813691010.jpg',
    defaultAlt: 'Small cat sleeping peacefully beside a potted eucalyptus plant',
  },
  'mascot-cat': {
    src: '/src/assets/images/nexus_cat_mascot_1796813691014.jpg',
    defaultAlt: 'NEXUS cat mascot with sage leaf',
  },
  'empty-sanctuary': {
    src: '/src/assets/images/botanical_empty_state_1796813691679.jpg',
    defaultAlt: 'Teacup, notebook, potted fern, and curious cat',
  },
  'corner-plant': {
    src: '/src/assets/images/botanical_corner_plant_1796813693145.jpg',
    defaultAlt: 'Potted olive and eucalyptus botanical sprig',
  },
};

interface BotanicalIllustrationProps {
  variant: IllustrationVariant;
  alt?: string;
  className?: string;
}

export const BotanicalIllustration: React.FC<BotanicalIllustrationProps> = ({
  variant,
  alt,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const asset = ILLUSTRATION_PATHS[variant];

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl bg-[#E8EDE3]/60 border border-[#E6E3DA] text-[#71866C] ${className}`}
        aria-label={alt ?? asset.defaultAlt}
      >
        <svg
          viewBox="0 0 48 48"
          className="w-10 h-10 stroke-current fill-none"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 36c0-10 7-18 16-20-2 9-7 16-16 20Z" />
          <path d="M28 16c4 4 6 9 6 14" />
          <path d="M18 36h16" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={asset.src}
      alt={alt ?? asset.defaultAlt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`botanical-blend select-none object-contain ${className}`}
    />
  );
};
