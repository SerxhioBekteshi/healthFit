import React from 'react';
import { Icon } from '@/components/ui/Icon';

interface PriceListNotesProps {
  notes: string[];
}

export const PriceListNotes: React.FC<PriceListNotesProps> = ({ notes }) => {
  if (notes.length === 0) return null;

  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {notes.map((note, index) => (
        <li
          key={index}
          className="flex items-start gap-3 rounded-xl border border-white/10 bg-panel px-4 py-3 text-sm text-bone/80"
        >
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-signal/15 text-signal">
            <Icon name="check" className="h-3 w-3" />
          </span>
          {note}
        </li>
      ))}
    </ul>
  );
};
