/**
 * src/arcade/SymptomPhoto.tsx — বাস্তব উপসর্গ-ছবির কার্ড (real handbook photo card)
 *
 * Renders one photograph from the appendix-5 visual handbook
 * (symptom-photos.ts) with the book citation badge. If the file cannot be
 * loaded (missing asset / first run offline before the runtime cache warms),
 * it degrades to the schematic SymptomIllustration so the game keeps
 * teaching instead of showing a broken image.
 */

import { useState } from 'react';
import { SymptomIllustration, type VisualKind } from './symptom-art';
import { photoUrl, photoCitation, type SymptomPhoto } from './symptom-photos';

export interface SymptomPhotoProps {
  photo: SymptomPhoto;
  /** Fallback schematic for concepts whose shape the SVG layer already knows. */
  fallbackKind?: VisualKind;
  /** Size classes for the photo frame (width/height). */
  className?: string;
  /** Show the বইয়ের পৃষ্ঠা citation chip. */
  showCitation?: boolean;
  /** Show the caption line under the photo. */
  showCaption?: boolean;
  /** image width hint */
  size?: number;
}

export function SymptomPhoto({
  photo,
  fallbackKind = 'healthy',
  className = 'h-36 w-full',
  showCitation = true,
  showCaption = false,
  size = 292,
}: SymptomPhotoProps) {
  const [failed, setFailed] = useState(false);
  const src = photoUrl(photo.file);

  if (failed) {
    return (
      <div className={`flex items-center justify-center overflow-hidden rounded-lg bg-green-950/80 ${className}`} role="img" aria-label={photo.titleBn}>
        <SymptomIllustration kind={fallbackKind} size={96} />
      </div>
    );
  }

  return (
    <figure className="m-0 w-full">
      <img
        src={src}
        alt={photo.titleBn}
        loading="lazy"
        width={size}
        onError={() => setFailed(true)}
        className={`${className} rounded-lg border border-emerald-300/25 object-cover shadow-inner`}
      />
      {(showCitation || showCaption) && (
        <figcaption className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] leading-tight">
          {showCaption && <span className="text-white/75">{photo.captionBn}</span>}
          {showCitation && <span className="shrink-0 rounded bg-black/30 px-1.5 py-0.5 font-bold text-emerald-200/90">📖 {photoCitation(photo)}</span>}
        </figcaption>
      )}
    </figure>
  );
}
