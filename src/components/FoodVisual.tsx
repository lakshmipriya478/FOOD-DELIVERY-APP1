import { useEffect, useState } from 'react';
import type { MenuItem } from '../types';

interface FoodVisualProps {
  imageUrl?: string;
  artworkKey: MenuItem['artworkKey'];
  alt: string;
  className?: string;
  visualSeed?: string;
}

export function FoodVisual({
  imageUrl,
  artworkKey,
  alt,
  className = '',
  visualSeed = alt,
}: FoodVisualProps) {
  const [imgError, setImgError] = useState(false);
  const seed = visualSeed
    .split('')
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);
  const fallbackUrl = 'generated-food/fallback.jpg';

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  return (
    <div className={`relative overflow-hidden bg-[#F3F1ED] ${className}`}>
      <img
        src={imgError || !imageUrl ? fallbackUrl : imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

export function DietaryIndicator({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6661]"
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <span
        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border ${
          isVeg ? 'border-[#15803D]' : 'border-[#B91C1C]'
        }`}
        aria-hidden="true"
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isVeg ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
          }`}
        />
      </span>
      <span>{isVeg ? 'Veg' : 'Non-Veg'}</span>
    </span>
  );
}
