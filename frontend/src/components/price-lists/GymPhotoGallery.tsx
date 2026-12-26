import React from 'react';
import { Card } from '@/components/ui/Card';
import { assetUrl } from '@/services/api';
import { t } from '@/i18n';
import type { PriceListPhoto } from '@gym/shared/types';

interface GymPhotoGalleryProps {
  photos: PriceListPhoto[];
}

export const GymPhotoGallery: React.FC<GymPhotoGalleryProps> = ({ photos }) => {
  if (photos.length === 0) {
    return (
      <Card className="text-sm text-bone/55">{t('No gym photos yet.')}</Card>
    );
  }

  return (
    <div className="space-y-3">
      <img
        src={assetUrl(photos[0].url)}
        alt={t('Gym photo {{n}}', { n: 1 })}
        className="aspect-[16/7] w-full rounded-2xl border border-white/10 bg-panel object-cover"
      />
      {photos.length > 1 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.slice(1).map((photo, index) => (
            <img
              key={photo.id}
              src={assetUrl(photo.url)}
              alt={t('Gym photo {{n}}', { n: index + 2 })}
              loading="lazy"
              className="aspect-[4/3] w-full rounded-xl border border-white/10 bg-panel object-cover"
            />
          ))}
        </div>
      ) : null}
    </div>
  );
};
