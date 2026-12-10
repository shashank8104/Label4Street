'use client';

import { useState } from 'react';
import Image from 'next/image';

interface GalleryMediaItem {
  id: number;
  url: string;
  alt: string | null;
}

export function ProductGallery({
  media,
  productName,
  discount,
}: {
  media: GalleryMediaItem[];
  productName: string;
  discount: number | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoom2x, setZoom2x] = useState(false);

  if (media.length === 0) {
    return (
      <div className="relative aspect-[4/5] w-full bg-surfaceStone overflow-hidden border border-borderSoft flex items-center justify-center font-mono text-xs text-greySecondary">
        No Preview Available
      </div>
    );
  }

  const current = media[activeIndex] || media[0];
  const hasMultiple = media.length > 1;

  function goPrev() {
    setActiveIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1));
  }

  function goNext() {
    setActiveIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1));
  }

  return (
    <>
      <div
        className="space-y-4"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && zoomOpen) {
            setZoomOpen(false);
            setZoom2x(false);
            return;
          }
          if (!hasMultiple) return;
          if (e.key === 'ArrowRight') goNext();
          if (e.key === 'ArrowLeft') goPrev();
        }}
      >
        {/* Single Main Photo Frame (Full-Resolution Lossless) */}
        <div className="relative aspect-[4/5] w-full bg-surfaceStone overflow-hidden border border-borderSoft group">
          <Image
            src={current.url}
            alt={current.alt || productName}
            fill
            priority
            unoptimized
            onClick={() => setZoomOpen(true)}
            className="object-cover object-center cursor-zoom-in transition-opacity duration-200"
          />

          {discount && (
            <div className="absolute top-4 right-4 bg-red-600 text-white font-mono text-xs px-2.5 py-1 uppercase font-bold tracking-wider z-10">
              {discount}% OFF
            </div>
          )}

          {/* Photo Counter */}
          {hasMultiple && (
            <div className="absolute top-4 left-4 bg-textDark/80 text-bgWarm font-mono text-[11px] px-2.5 py-1 tracking-wider z-10">
              {activeIndex + 1} / {media.length}
            </div>
          )}

          {/* Zoom Trigger Button */}
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="absolute bottom-3 right-3 bg-white/90 hover:bg-white text-textDark border border-borderSoft px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider shadow-sm transition z-10"
          >
            Zoom HD
          </button>

          {/* Left / Right Overlay Navigation Buttons */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-textDark border border-borderSoft w-10 h-10 flex items-center justify-center font-mono text-sm shadow-sm transition z-10"
              >
                &larr;
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-textDark border border-borderSoft w-10 h-10 flex items-center justify-center font-mono text-sm shadow-sm transition z-10"
              >
                &rarr;
              </button>
            </>
          )}
        </div>

        {/* Explicit Step Controls + Thumbnails */}
        {hasMultiple && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goPrev}
                className="border border-borderSoft hover:border-textDark bg-white px-4 py-2 text-xs font-mono uppercase tracking-wider text-textDark transition"
              >
                &larr; Previous
              </button>
              <span className="text-[11px] font-mono text-greySecondary truncate">
                {current.alt || `Photo ${activeIndex + 1}`}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="bg-textDark text-bgWarm hover:bg-black px-4 py-2 text-xs font-mono uppercase tracking-wider font-semibold transition"
              >
                Next Photo &rarr;
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {media.map((m, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className={`relative w-16 aspect-[4/5] shrink-0 overflow-hidden border transition ${
                      isActive
                        ? 'border-textDark ring-1 ring-textDark'
                        : 'border-borderSoft opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={m.url}
                      alt={m.alt || `${productName} thumbnail ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* High-Resolution Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col"
          onClick={() => {
            setZoomOpen(false);
            setZoom2x(false);
          }}
        >
          <div
            className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 text-white text-xs font-mono"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="truncate">
              {current.alt || productName} ({activeIndex + 1}/{media.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom2x((z) => !z)}
                className="border border-white/30 hover:border-white px-3 py-1 uppercase"
              >
                {zoom2x ? 'Fit Screen' : '2x Detail Zoom'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomOpen(false);
                  setZoom2x(false);
                }}
                className="bg-white text-black px-3 py-1 uppercase font-bold"
              >
                Close &times;
              </button>
            </div>
          </div>

          <div
            className="flex-1 overflow-auto flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.url}
              alt={current.alt || productName}
              onClick={() => setZoom2x((z) => !z)}
              className={
                zoom2x
                  ? 'max-w-none w-auto h-auto cursor-zoom-out'
                  : 'max-h-[85vh] w-auto object-contain cursor-zoom-in'
              }
            />
          </div>

          {hasMultiple && (
            <div
              className="flex items-center justify-center gap-4 py-3 border-t border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={goPrev}
                className="border border-white/30 text-white hover:border-white px-4 py-1.5 text-xs font-mono uppercase"
              >
                &larr; Previous
              </button>
              <button
                type="button"
                onClick={goNext}
                className="border border-white/30 text-white hover:border-white px-4 py-1.5 text-xs font-mono uppercase"
              >
                Next &rarr;
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
