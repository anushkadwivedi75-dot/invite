import React, { useState, useRef, useEffect } from 'react';
import { Camera, Download, Upload, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

export const WeddingPhotoFrame: React.FC = () => {
  const [userImage, setUserImage] = useState<HTMLImageElement | null>(null);
  const [scale, setScale] = useState<number>(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setUserImage(img);
        renderFrame(img, 1);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const renderFrame = (img: HTMLImageElement | null = userImage, currentScale: number = scale) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 600;
    canvas.width = size;
    canvas.height = size;

    // Background base
    ctx.fillStyle = '#FFF9F5';
    ctx.fillRect(0, 0, size, size);

    // 1. Draw User Image in inner circle or arch
    if (img) {
      ctx.save();
      // Clip to decorative arched frame
      ctx.beginPath();
      // Arched window shape
      ctx.arc(size / 2, 260, 180, Math.PI, 0); // Top arch
      ctx.lineTo(size / 2 + 180, 480);
      ctx.lineTo(size / 2 - 180, 480);
      ctx.closePath();
      ctx.clip();

      // Draw photo centered with scale
      const aspect = img.width / img.height;
      let drawW = 360 * currentScale;
      let drawH = (360 / aspect) * currentScale;
      if (aspect < 1) {
        drawH = 400 * currentScale;
        drawW = (400 * aspect) * currentScale;
      }
      ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2 + 10, drawW, drawH);
      ctx.restore();
    } else {
      // Placeholder illustration inside window
      ctx.fillStyle = '#FCE7ED';
      ctx.beginPath();
      ctx.arc(size / 2, 260, 180, Math.PI, 0);
      ctx.lineTo(size / 2 + 180, 480);
      ctx.lineTo(size / 2 - 180, 480);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#736368';
      ctx.font = '14px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Upload your selfie to preview the keepsake', size / 2, 320);
    }

    // 2. Decorative Floral Jharokha Arch Overlay
    ctx.strokeStyle = '#E09F3E';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size / 2, 260, 182, Math.PI, 0);
    ctx.lineTo(size / 2 + 182, 482);
    ctx.lineTo(size / 2 - 182, 482);
    ctx.closePath();
    ctx.stroke();

    // Outer blush border
    ctx.strokeStyle = '#B83B64';
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, size - 32, size - 32);

    ctx.strokeStyle = '#F5C75B';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, size - 48, size - 48);

    // Decorative corner rosettes
    const corners = [
      [36, 36],
      [size - 36, 36],
      [36, size - 36],
      [size - 36, size - 36],
    ];
    corners.forEach(([cx, cy]) => {
      ctx.fillStyle = '#B83B64';
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F5C75B';
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Top Crest Header
    ctx.fillStyle = '#2A1E22';
    ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '3px';
    ctx.fillText('HIMALAYAN WEDDING CELEBRATION', size / 2, 58);

    // Couple Names & Venue Footer
    ctx.fillStyle = '#B83B64';
    ctx.font = 'bold 22px "Playfair Display", serif';
    ctx.fillText('Vaishali Shukla & Rishabh Agrawal', size / 2, 524);

    ctx.fillStyle = '#2A1E22';
    ctx.font = '12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('30th – 31st January 2027 · Jim Corbett, Uttarakhand', size / 2, 550);
  };

  useEffect(() => {
    renderFrame();
  }, [userImage, scale]);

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
    link.download = 'Vaishali-Shukla-Rishabh-Agrawal-Wedding-Keepsake-Frame.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="p-6 md:p-8 rounded-3xl bg-white border border-blush-200 shadow-md">
      <div className="flex items-center gap-2 mb-2">
        <Camera className="w-5 h-5 text-blush-500" />
        <h4 className="text-xl font-serif font-bold text-charcoal">
          Custom Wedding Photo Frame
        </h4>
      </div>
      <p className="text-xs text-charcoal-muted mb-6">
        Snap or upload a selfie to generate your personalized keepsake frame inside our pastel mountain floral jharokha!
      </p>

      {/* Upload button & Scale adjustment */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blush-500 hover:bg-blush-600 text-white font-sans text-xs font-semibold shadow-sm transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Your Photo</span>
          </button>
        </div>

        {userImage && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-charcoal-muted">Zoom:</span>
            <input
              type="range"
              min="0.6"
              max="2.0"
              step="0.05"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="w-28 accent-blush-500"
            />
          </div>
        )}
      </div>

      {/* Canvas Frame Display */}
      <div className="flex justify-center mb-6">
        <canvas
          ref={canvasRef}
          className="rounded-2xl shadow-xl max-w-full h-auto border-2 border-blush-200"
          style={{ width: '420px', height: '420px' }}
        />
      </div>

      <div className="text-center">
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-marigold-500 hover:bg-marigold-600 text-white font-sans text-xs md:text-sm font-semibold shadow-md transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Save Framed Photo (PNG)</span>
        </button>
      </div>
    </div>
  );
};
