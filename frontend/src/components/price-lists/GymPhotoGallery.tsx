import React, { useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { assetUrl } from '@/services/api';
import { t } from '@/i18n';
import type { PriceListPhoto } from '@gym/shared/types';

interface GymPhotoGalleryProps {
  photos: PriceListPhoto[];
}

export const GymPhotoGallery: React.FC<GymPhotoGalleryProps> = ({ photos }) => {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  if (photos.length === 0) {
    return (
      <Card className="text-sm text-bone/55">{t('No gym photos yet.')}</Card>
    );
  }

  const moveTo = (index: number): void => {
    track.current?.scrollTo({
      left: index * track.current.clientWidth,
      behavior: 'smooth',
    });
    setActive(index);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-panel">
      <div
        ref={track}
        onScroll={(event) => {
          const element = event.currentTarget;
          if (element.clientWidth) {
            setActive(
              Math.min(
                photos.length - 1,
                Math.round(element.scrollLeft / element.clientWidth)
              )
            );
          }
        }}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo, index) => (
          <img
            key={photo.id}
            src={assetUrl(photo.url)}
            alt={t('Gym photo {{n}}', { n: index + 1 })}
            loading={index === 0 ? 'eager' : 'lazy'}
            className="aspect-[4/3] w-full shrink-0 snap-center object-cover sm:aspect-[16/8]"
          />
        ))}
      </div>
      {photos.length > 1 ? (
        <>
          <button
            type="button"
            aria-label={t('Previous')}
            disabled={active === 0}
            onClick={() => moveTo(active - 1)}
            className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-ink/70 text-bone transition hover:bg-ink disabled:opacity-0"
          >
            <Icon name="chevron" className="h-5 w-5 rotate-180" />
          </button>
          <button
            type="button"
            aria-label={t('Next')}
            disabled={active === photos.length - 1}
            onClick={() => moveTo(active + 1)}
            className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-ink/70 text-bone transition hover:bg-ink disabled:opacity-0"
          >
            <Icon name="chevron" className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-ink/60 px-3 py-2">
            {photos.map((photo, index) => (
              <span
                key={photo.id}
                className={`h-1.5 rounded-full transition-all ${
                  index === active ? 'w-5 bg-bone' : 'w-1.5 bg-bone/50'
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
};
