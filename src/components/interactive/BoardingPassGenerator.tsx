import React, { useState, useRef, useEffect } from 'react';
import { Download, Sparkles, Plane, Ticket } from 'lucide-react';
import confetti from 'canvas-confetti';

export const BoardingPassGenerator: React.FC = () => {
  const [passengerName, setPassengerName] = useState<string>('Guest of Honour');
  const [originCity, setOriginCity] = useState<string>('Delhi NCR (DEL)');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const drawPass = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dimensions: 700 x 280
    const w = 700;
    const h = 280;
    canvas.width = w;
    canvas.height = h;

    // Background gradient: Soft blush to butter gold
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#FFF9F5');
    grad.addColorStop(0.5, '#FCE7ED');
    grad.addColorStop(1, '#FEF9DA');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Border
    ctx.strokeStyle = '#E09F3E';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    // Inner gold dotted line
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#B83B64';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.setLineDash([]);

    // Perforation line for tear-off stub (at x = 500)
    ctx.strokeStyle = '#B83B64';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(510, 12);
    ctx.lineTo(510, h - 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Header strip left
    ctx.fillStyle = '#B83B64';
    ctx.fillRect(14, 14, 494, 38);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('HIMALAYAN WEDDING AIRWAY · SPECIAL CHARTER', 30, 38);
    ctx.fillText('FLIGHT RV-2027', 390, 38);

    // Header strip stub
    ctx.fillStyle = '#E09F3E';
    ctx.fillRect(512, 14, w - 526, 38);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BOARDING PASS', 530, 38);

    // Passenger Name Label & Value
    ctx.fillStyle = '#736368';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PASSENGER NAME', 30, 75);
    ctx.fillStyle = '#2A1E22';
    ctx.font = 'bold 18px "Playfair Display", serif';
    ctx.fillText((passengerName || 'GUEST OF HONOUR').toUpperCase(), 30, 98);

    // Origin to Destination Route
    ctx.fillStyle = '#736368';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ORIGIN', 30, 130);
    ctx.fillText('DESTINATION', 190, 130);
    ctx.fillText('DATE', 350, 130);

    ctx.fillStyle = '#2A1E22';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText((originCity || 'DELHI NCR').toUpperCase(), 30, 150);

    ctx.fillStyle = '#B83B64';
    ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('JIM CORBETT (RMR)', 190, 150);

    ctx.fillStyle = '#2A1E22';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('30 JAN 2027', 350, 150);

    // Flight Details Row
    ctx.fillStyle = '#736368';
    ctx.font = '10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('GATE', 30, 185);
    ctx.fillText('BOARDING TIME', 110, 185);
    ctx.fillText('SEAT', 240, 185);
    ctx.fillText('CLASS', 330, 185);

    ctx.fillStyle = '#2A1E22';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HILLS-1', 30, 205);
    ctx.fillText('11:00 AM', 110, 205);
    ctx.fillText('VIP-01', 240, 205);
    ctx.fillText('ROYAL FIRST', 330, 205);

    // Barcode mock at bottom left
    ctx.fillStyle = '#2A1E22';
    for (let i = 30; i < 440; i += Math.random() > 0.4 ? 4 : 8) {
      ctx.fillRect(i, 225, (i % 6) + 1, 28);
    }

    // Stub section details (Right)
    ctx.fillStyle = '#736368';
    ctx.font = '9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('PASSENGER', 530, 75);
    ctx.fillStyle = '#2A1E22';
    ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText((passengerName || 'GUEST').slice(0, 14).toUpperCase(), 530, 92);

    ctx.fillStyle = '#736368';
    ctx.font = '9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DESTINATION', 530, 115);
    ctx.fillStyle = '#B83B64';
    ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('JIM CORBETT', 530, 130);

    ctx.fillStyle = '#736368';
    ctx.font = '9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SEAT', 530, 155);
    ctx.fillText('FLIGHT', 600, 155);
    ctx.fillStyle = '#2A1E22';
    ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VIP-01', 530, 172);
    ctx.fillText('RV-2027', 600, 172);

    // Little mountain emblem on stub
    ctx.fillStyle = '#E09F3E';
    ctx.font = '22px serif';
    ctx.fillText('🏔️', 590, 235);
  };

  useEffect(() => {
    drawPass();
  }, [passengerName, originCity]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
    });

    const link = document.createElement('a');
    link.download = `Boarding-Pass-${passengerName.replace(/\s+/g, '-')}-Corbett.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="p-6 md:p-8 rounded-3xl bg-white border border-blush-200 shadow-md">
      <div className="flex items-center gap-2 mb-2">
        <Ticket className="w-5 h-5 text-blush-500" />
        <h4 className="text-xl font-serif font-bold text-charcoal">
          Mountain Boarding Pass Generator
        </h4>
      </div>
      <p className="text-xs text-charcoal-muted mb-6">
        Enter your name and home city to print your honorary VIP boarding pass to Jim Corbett!
      </p>

      {/* Input controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-sans font-bold text-charcoal mb-1">
            Guest / Family Name:
          </label>
          <input
            type="text"
            value={passengerName}
            onChange={(e) => setPassengerName(e.target.value)}
            placeholder="e.g. Simran & Kabir"
            className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
          />
        </div>
        <div>
          <label className="block text-xs font-sans font-bold text-charcoal mb-1">
            Origin City:
          </label>
          <input
            type="text"
            value={originCity}
            onChange={(e) => setOriginCity(e.target.value)}
            placeholder="e.g. Mumbai (BOM) or Delhi (DEL)"
            className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-blush-300 bg-cream-50 focus:outline-none focus:ring-2 focus:ring-blush-400"
          />
        </div>
      </div>

      {/* Canvas preview (Responsive wrapper) */}
      <div className="w-full overflow-x-auto p-2 bg-cream-100 rounded-2xl border border-blush-200 flex justify-center mb-6">
        <canvas
          ref={canvasRef}
          className="rounded-xl shadow-md max-w-full h-auto"
          style={{ width: '600px', height: '240px' }}
        />
      </div>

      {/* Download button */}
      <div className="text-center">
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blush-500 hover:bg-blush-600 text-white font-sans text-xs md:text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Save & Download Boarding Pass (PNG)</span>
        </button>
      </div>
    </div>
  );
};
