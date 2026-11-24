import React from 'react';
import { Image as ImageIcon, Sparkles } from 'lucide-react';

interface MediaPlaceholderProps {
  label: string;
  sublabel?: string;
  aspectRatio?: string;
  className?: string;
  imageUrl?: string | null;
  alt?: string;
}

export const MediaPlaceholder: React.FC<MediaPlaceholderProps> = ({
  label,
  sublabel = "Configured in weddingConfig.ts · Ready to swap with custom illustration or photo",
  aspectRatio = "aspect-[4/3]",
  className = "",
  imageUrl,
  alt = "Wedding media",
}) => {
  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden rounded-2xl shadow-md border border-blush-200 ${aspectRatio} ${className}`}>
        <img src={imageUrl} alt={alt} className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
      </div>
    );
  }

  return (
    <div
      className={`relative group overflow-hidden rounded-2xl border-2 border-dashed border-blush-300 bg-gradient-to-br from-cream-100 via-blush-50/60 to-marigold-100/40 p-6 flex flex-col items-center justify-center text-center transition-all duration-300 hover:border-blush-400 hover:shadow-lg ${aspectRatio} ${className}`}
    >
      {/* Decorative Aipan corner dots */}
      <div className="absolute top-3 left-3 w-3 h-3 rounded-full border border-blush-400 bg-blush-200/50 flex items-center justify-center">
        <span className="w-1 h-1 rounded-full bg-blush-500"></span>
      </div>
      <div className="absolute top-3 right-3 w-3 h-3 rounded-full border border-blush-400 bg-blush-200/50 flex items-center justify-center">
        <span className="w-1 h-1 rounded-full bg-blush-500"></span>
      </div>
      <div className="absolute bottom-3 left-3 w-3 h-3 rounded-full border border-blush-400 bg-blush-200/50 flex items-center justify-center">
        <span className="w-1 h-1 rounded-full bg-blush-500"></span>
      </div>
      <div className="absolute bottom-3 right-3 w-3 h-3 rounded-full border border-blush-400 bg-blush-200/50 flex items-center justify-center">
        <span className="w-1 h-1 rounded-full bg-blush-500"></span>
      </div>

      <div className="w-14 h-14 rounded-full bg-blush-100 border border-blush-300 flex items-center justify-center text-blush-500 mb-3 shadow-inner group-hover:scale-110 transition-transform">
        <ImageIcon className="w-7 h-7 stroke-[1.5]" />
      </div>

      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-200/70 border border-blush-300/80 text-[11px] font-semibold text-blush-700 uppercase tracking-widest mb-2">
        <Sparkles className="w-3 h-3 text-marigold-600" />
        Editorial Slot
      </div>

      <h4 className="text-sm md:text-base font-serif font-bold text-charcoal tracking-wide px-4 max-w-sm">
        {label}
      </h4>

      <p className="text-xs text-charcoal-muted mt-2 max-w-xs font-sans leading-relaxed">
        {sublabel}
      </p>
    </div>
  );
};
