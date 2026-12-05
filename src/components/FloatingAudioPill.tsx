import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import { WEDDING_DATA } from '@/config/weddingConfig';

export const FloatingAudioPill: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const songUrl = WEDDING_DATA.mediaPlaceholders.backgroundMusicUrl;

  useEffect(() => {
    if (audioElRef.current && songUrl) {
      audioEngine.attachAudioElement(audioElRef.current, songUrl);
    } else {
      audioEngine.init(songUrl, true);
    }
    setIsPlaying(audioEngine.getIsPlaying());
    return audioEngine.subscribe(setIsPlaying);
  }, [songUrl]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    audioEngine.toggle();
  };

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-6 sm:right-6 z-40">
      {/* Native DOM <audio autoplay loop> element controlled by audioEngine */}
      {songUrl && (
        <audio
          ref={audioElRef}
          src={songUrl}
          autoPlay
          loop
          preload="auto"
          playsInline
          className="hidden"
        />
      )}

      <button
        onClick={handleToggle}
        className={`group flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full shadow-lg border backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95 ${
          isPlaying
            ? 'bg-cream-50/95 border-blush-300 text-blush-600 shadow-blush-300/30'
            : 'bg-white/90 border-charcoal/10 text-charcoal-muted hover:text-charcoal'
        }`}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
      >
        {/* Animated equalizer bars when playing */}
        {isPlaying ? (
          <div className="flex items-end gap-[3px] h-3.5 w-3.5 pb-0.5">
            <span className="w-[3px] bg-blush-500 rounded-full animate-[pulseSubtle_0.8s_ease-in-out_infinite] h-3"></span>
            <span className="w-[3px] bg-marigold-500 rounded-full animate-[pulseSubtle_1.1s_ease-in-out_infinite] h-2"></span>
            <span className="w-[3px] bg-blush-500 rounded-full animate-[pulseSubtle_0.6s_ease-in-out_infinite] h-3.5"></span>
          </div>
        ) : (
          <VolumeX className="w-4 h-4 text-charcoal-muted" />
        )}

        <span className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase font-sans">
          {isPlaying ? 'Music On' : 'Music Off'}
        </span>

        {isPlaying && (
          <Volume2 className="w-3.5 h-3.5 text-blush-400 group-hover:text-blush-600 transition-colors" />
        )}
      </button>
    </div>
  );
};
