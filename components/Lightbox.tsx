"use client";
import { useCallback, useEffect } from "react";
import SafeImg from "@/components/SafeImg";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "@/components/icons";

export interface LightboxImage {
  src: string;
  title: string;
  subtitle?: string;
}

export default function Lightbox({ images, index, onClose, onNavigate }: {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onNavigate: (i: number) => void;
}) {
  const img = images[index];

  const prev = useCallback(() => onNavigate((index - 1 + images.length) % images.length), [index, images.length, onNavigate]);
  const next = useCallback(() => onNavigate((index + 1) % images.length), [index, images.length, onNavigate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, prev, next]);

  if (!img) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-sm fade-in flex flex-col" onClick={onClose} role="dialog" aria-modal="true">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 h-16 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
        <div className="min-w-0">
          <div className="text-white font-semibold text-[14px] truncate">{img.title}</div>
          {img.subtitle && <div className="text-white/55 text-[12px] truncate">{img.subtitle}</div>}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-white/55 text-[12.5px] font-medium tabular-nums">{index + 1} / {images.length}</span>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white tap">
            <XIcon size={17} />
          </button>
        </div>
      </div>

      {/* Image */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-16 pb-6 min-h-0" onClick={(e) => e.stopPropagation()}>
        {images.length > 1 && (
          <button onClick={prev} aria-label="Previous" className="hidden sm:flex w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center text-white tap flex-shrink-0 mr-4">
            <ChevronLeftIcon size={20} />
          </button>
        )}
        <SafeImg key={img.src} src={img.src} alt={img.title} className="max-h-full max-w-full rounded-xl object-contain fade-in" />
        {images.length > 1 && (
          <button onClick={next} aria-label="Next" className="hidden sm:flex w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center text-white tap flex-shrink-0 ml-4">
            <ChevronRightIcon size={20} />
          </button>
        )}
      </div>

      {/* Mobile nav */}
      {images.length > 1 && (
        <div className="sm:hidden flex justify-center gap-4 pb-8" onClick={(e) => e.stopPropagation()}>
          <button onClick={prev} aria-label="Previous" className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white tap"><ChevronLeftIcon size={20} /></button>
          <button onClick={next} aria-label="Next" className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white tap"><ChevronRightIcon size={20} /></button>
        </div>
      )}
    </div>
  );
}
