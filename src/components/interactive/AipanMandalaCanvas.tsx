import React, { useState } from 'react';
import { Sparkles, RotateCcw } from 'lucide-react';
import { audioEngine } from '@/utils/audioEngine';
import confetti from 'canvas-confetti';

export const AipanMandalaCanvas: React.FC = () => {
  // 16 sacred geometric nodes in concentric rings
  const totalNodes = 16;
  const [litNodes, setLitNodes] = useState<number[]>([]);

  const handleNodeClick = (index: number) => {
    if (litNodes.includes(index)) {
      setLitNodes(litNodes.filter((i) => i !== index));
    } else {
      const updated = [...litNodes, index];
      setLitNodes(updated);
      // Play a lovely pentatonic tone
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
      audioEngine.playPluck(notes[index % notes.length]);

      if (updated.length === totalNodes) {
        audioEngine.playCelebrationChime();
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
        });
      }
    }
  };

  const handleLightAll = () => {
    const all = Array.from({ length: totalNodes }, (_, i) => i);
    setLitNodes(all);
    audioEngine.playCelebrationChime();
    confetti({
      particleCount: 60,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
    });
  };

  const handleReset = () => {
    setLitNodes([]);
  };

  return (
    <div className="p-6 md:p-8 rounded-3xl bg-white border border-marigold-200 shadow-md text-center">
      <div className="flex items-center justify-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-marigold-600" />
        <h4 className="text-xl font-serif font-bold text-charcoal">
          Interactive Kumaoni Aipan / Mandala
        </h4>
      </div>
      <p className="text-xs text-charcoal-muted max-w-md mx-auto mb-6">
        Tap the sacred geometric nodes below to illuminate the traditional Kumaon Aipan rangoli with pastel lights!
      </p>

      {/* Mandala SVG with interactive nodes */}
      <div className="relative w-72 h-72 sm:w-80 sm:h-80 mx-auto my-4 flex items-center justify-center">
        <svg viewBox="0 0 400 400" className="w-full h-full select-none">
          {/* Background Aipan concentric geometry */}
          <circle cx="200" cy="200" r="180" fill="#FFF9F5" stroke="#B83B64" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="200" cy="200" r="140" fill="none" stroke="#E09F3E" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="90" fill="none" stroke="#B83B64" strokeWidth="2" />
          <circle cx="200" cy="200" r="40" fill="#FCE7ED" stroke="#E09F3E" strokeWidth="1.5" />

          {/* Central Lotus Flower */}
          <circle cx="200" cy="200" r="16" fill="#B83B64" />
          <circle cx="200" cy="200" r="8" fill="#F5C75B" />

          {/* Inner 8 Nodes (Ring 1: radius 90) */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * 2 * Math.PI) / 8;
            const x = 200 + 90 * Math.cos(angle);
            const y = 200 + 90 * Math.sin(angle);
            const isLit = litNodes.includes(i);

            return (
              <g key={`inner-${i}`} onClick={() => handleNodeClick(i)} className="cursor-pointer group">
                {/* Connecting sacred line */}
                <line x1="200" y1="200" x2={x} y2={y} stroke={isLit ? '#E09F3E' : '#E8D8C4'} strokeWidth={isLit ? 2 : 1} />
                {/* Node petal */}
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  fill={isLit ? '#F5C75B' : '#FFFDF9'}
                  stroke={isLit ? '#E09F3E' : '#B83B64'}
                  strokeWidth="2"
                  filter={isLit ? 'drop-shadow(0 0 6px #F5C75B)' : 'none'}
                  className="transition-all duration-300 group-hover:scale-125"
                />
                {isLit && <circle cx={x} cy={y} r="5" fill="#FFFFFF" />}
              </g>
            );
          })}

          {/* Outer 8 Nodes (Ring 2: radius 140) */}
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = ((i + 0.5) * 2 * Math.PI) / 8;
            const x = 200 + 140 * Math.cos(angle);
            const y = 200 + 140 * Math.sin(angle);
            const nodeIndex = i + 8;
            const isLit = litNodes.includes(nodeIndex);

            return (
              <g key={`outer-${i}`} onClick={() => handleNodeClick(nodeIndex)} className="cursor-pointer group">
                <line x1="200" y1="200" x2={x} y2={y} stroke={isLit ? '#B83B64' : '#E8D8C4'} strokeWidth={isLit ? 2 : 1} strokeDasharray="3 3" />
                <circle
                  cx={x}
                  cy={y}
                  r="14"
                  fill={isLit ? '#B83B64' : '#FFFDF9'}
                  stroke={isLit ? '#F7D6E0' : '#E09F3E'}
                  strokeWidth="2"
                  filter={isLit ? 'drop-shadow(0 0 8px #B83B64)' : 'none'}
                  className="transition-all duration-300 group-hover:scale-125"
                />
                {isLit && <circle cx={x} cy={y} r="6" fill="#FDE6A8" />}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="text-xs font-sans text-charcoal-soft font-medium mb-5">
        Lit: {litNodes.length} / {totalNodes} nodes {litNodes.length === totalNodes && "✨ All Lit Up! Sacred Aipan Blessed!"}
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          onClick={handleLightAll}
          className="px-5 py-2.5 rounded-full bg-marigold-500 hover:bg-marigold-600 text-white font-sans text-xs font-semibold shadow-sm transition-all"
        >
          Light them all ✨
        </button>

        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-cream-200 hover:bg-cream-300 text-charcoal font-sans text-xs font-semibold transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Start again</span>
        </button>
      </div>
    </div>
  );
};
