"use client";
import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
};

export default function SafeImg({ src, alt, className = "" }: Props) {
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <div className={`${className} bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center`}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d4d4d4" strokeWidth="1.5" strokeLinecap="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`${className} object-cover`} onError={() => setErr(true)} />;
}
