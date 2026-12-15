import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Send,
  CheckCircle2,
  User,
  Users,
  CalendarCheck,
  MessageSquare,
  Sparkles,
  ChevronDown,
  Heart,
  Upload,
  FileCheck2,
  Trash2,
  Gift,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { WEDDING_DATA } from '@/config/weddingConfig';
import { audioEngine } from '@/utils/audioEngine';
import { GlideIn } from '@/components/animations/GlideIn';

interface UploadedAadharItem {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  base64: string;
}

interface RsvpFormState {
  id: string;
  guestName: string;
  guestCount: string;
  attendance: string;
  songRequest: string;
  selectedGifts: string[];
  customGiftIdea: string;
  aadharFileName: string;
  aadharFileSize: number;
  aadharMimeType: string;
  aadharBase64: string;
  aadharFiles: UploadedAadharItem[];
  honeyPot: string;
}

const createUniqueRsvpId = () =>
  `RSVP-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

export const SectionRsvp: React.FC = () => {
  const { giftWishlist, whatsappPartyGroup, rsvpCloudWebhookUrl } = WEDDING_DATA;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const rsvpCardRef = useRef<HTMLDivElement | null>(null);
  const unlimitedGiftLabels = React.useMemo(
    () =>
      new Set(
        giftWishlist
          .filter((item) => Boolean((item as { allowMultiple?: boolean }).allowMultiple))
          .map((item) => item.label)
      ),
    [giftWishlist]
  );

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [formData, setFormData] = useState<RsvpFormState>(() => ({
    id: createUniqueRsvpId(),
    guestName: '',
    guestCount: '2',
    attendance: 'both',
    songRequest: '',
    selectedGifts: [],
    customGiftIdea: '',
    aadharFileName: '',
    aadharFileSize: 0,
    aadharMimeType: '',
    aadharBase64: '',
    aadharFiles: [],
    honeyPot: '',
  }));

  const [aadharError, setAadharError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [syncedToExcel, setSyncedToExcel] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [pledgedGifts, setPledgedGifts] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('vr_pledged_gifts');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string' && !unlimitedGiftLabels.has(item))
        : [];
    } catch {
      return [];
    }
  });
  const [giftPromptMessage, setGiftPromptMessage] = useState<{ item: string; message: string } | null>(null);
  const giftPromptTimeoutRef = useRef<number | null>(null);

  const mergePledgedGifts = (incoming: string[]) => {
    const filtered = incoming.filter((g) => g && !unlimitedGiftLabels.has(g));
    if (!filtered.length) return;
    setPledgedGifts((prev) => {
      const next = Array.from(new Set([...prev.filter((g) => !unlimitedGiftLabels.has(g)), ...filtered]));
      try {
        localStorage.setItem('vr_pledged_gifts', JSON.stringify(next));
      } catch {
        // ignore storage restriction
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isSubmitted) return;
    const raf = window.requestAnimationFrame(() => {
      rsvpCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isSubmitted]);

  useEffect(() => {
    let isCancelled = false;

    const loadPledgedGifts = async () => {
      const collected: string[] = [];

      try {
        const res = await fetch('/api/rsvp', { cache: 'no-store' });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = await res.json();
          if (Array.isArray(data?.pledgedGifts)) {
            for (const g of data.pledgedGifts) {
              if (typeof g === 'string' && g.trim()) {
                collected.push(g.trim());
              }
            }
          }
        }
      } catch {
        // ignore if /api/rsvp is unavailable
      }

      if (rsvpCloudWebhookUrl) {
        try {
          const cloudRes = await fetch(rsvpCloudWebhookUrl, { cache: 'no-store' });
          const contentType = cloudRes.headers.get('content-type') || '';
          if (cloudRes.ok && contentType.includes('application/json')) {
            const cloudData = await cloudRes.json();
            if (Array.isArray(cloudData?.pledgedGifts)) {
              for (const g of cloudData.pledgedGifts) {
                if (typeof g === 'string' && g.trim()) {
                  collected.push(g.trim());
                }
              }
            }
          }
        } catch {
          // ignore if webhook does not support CORS GET
        }
      }

      if (!isCancelled && collected.length > 0) {
        mergePledgedGifts(collected);
      }
    };

    loadPledgedGifts();
    const onFocus = () => loadPledgedGifts();
    window.addEventListener('focus', onFocus);

    return () => {
      isCancelled = true;
      window.removeEventListener('focus', onFocus);
      if (giftPromptTimeoutRef.current !== null) {
        window.clearTimeout(giftPromptTimeoutRef.current);
      }
    };
  }, [rsvpCloudWebhookUrl, isExpanded, isSubmitted]);

  const compressImageDataUrl = (dataUrl: string, mimeType: string): Promise<string> => {
    return new Promise((resolve) => {
      if (!mimeType.startsWith('image/')) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 1050;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const scale = MAX_DIM / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
      reader.readAsDataURL(file);
    });

  const handleAadharChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setAadharError(null);
    const selectedList = e.target.files ? Array.from(e.target.files) : [];
    if (!selectedList.length) return;

    const maxBytes = 8 * 1024 * 1024; // 8 MB raw limit per file before smart compression
    const maxFiles = 10;

    if (formData.aadharFiles.length + selectedList.length > maxFiles) {
      setAadharError(`You can attach up to ${maxFiles} Aadhar files per RSVP.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const tooBig = selectedList.find((f) => f.size > maxBytes);
    if (tooBig) {
      setAadharError(`"${tooBig.name}" is too large (max 8 MB per file). Please upload a smaller image or PDF.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      const processed: UploadedAadharItem[] = [];
      for (const file of selectedList) {
        const rawResult = await readFileAsDataUrl(file);
        const optimizedData = await compressImageDataUrl(rawResult, file.type);
        processed.push({
          id: `aadhar-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type.startsWith('image/') ? 'image/jpeg' : file.type,
          base64: optimizedData,
        });
      }

      setFormData((prev) => {
        const nextFiles = [...prev.aadharFiles, ...processed];
        const primary = nextFiles[0];
        return {
          ...prev,
          aadharFiles: nextFiles,
          aadharFileName: nextFiles.map((f) => f.fileName).join(', '),
          aadharFileSize: nextFiles.reduce((sum, f) => sum + (f.fileSize || 0), 0),
          aadharMimeType: primary?.mimeType || '',
          aadharBase64: primary?.base64 || '',
        };
      });
    } catch {
      setAadharError('Could not read one of the selected files. Please try another photo or PDF.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveAadharItem = (targetId: string) => {
    setAadharError(null);
    setFormData((prev) => {
      const nextFiles = prev.aadharFiles.filter((f) => f.id !== targetId);
      const primary = nextFiles[0];
      return {
        ...prev,
        aadharFiles: nextFiles,
        aadharFileName: nextFiles.map((f) => f.fileName).join(', '),
        aadharFileSize: nextFiles.reduce((sum, f) => sum + (f.fileSize || 0), 0),
        aadharMimeType: primary?.mimeType || '',
        aadharBase64: primary?.base64 || '',
      };
    });
  };

  const handleClearAadhar = () => {
    setFormData((prev) => ({
      ...prev,
      aadharFileName: '',
      aadharFileSize: 0,
      aadharMimeType: '',
      aadharBase64: '',
      aadharFiles: [],
    }));
    setAadharError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const showAlreadyPledgedPrompt = (itemLabel: string) => {
    setGiftPromptMessage({
      item: itemLabel,
      message: 'OH! someone already pledged to get our fav couple this!',
    });
    if (giftPromptTimeoutRef.current !== null) {
      window.clearTimeout(giftPromptTimeoutRef.current);
    }
    giftPromptTimeoutRef.current = window.setTimeout(() => {
      setGiftPromptMessage(null);
    }, 6000);
  };

  const toggleGiftOption = (label: string) => {
    if (!unlimitedGiftLabels.has(label) && pledgedGifts.includes(label)) {
      showAlreadyPledgedPrompt(label);
      return;
    }

    setGiftPromptMessage(null);
    setFormData((prev) => {
      const exists = prev.selectedGifts.includes(label);
      return {
        ...prev,
        selectedGifts: exists
          ? prev.selectedGifts.filter((g) => g !== label)
          : [...prev.selectedGifts, label],
      };
    });
  };

  const handleCopyWhatsappLink = async () => {
    try {
      await navigator.clipboard.writeText(whatsappPartyGroup.url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.honeyPot) return;

    setSubmitError(null);
    if (formData.aadharFiles.length === 0 && !formData.aadharFileName) {
      setAadharError('Please upload at least one Aadhar Card photo or PDF for resort check-in.');
      return;
    }

    setIsSubmitting(true);

    const combinedGiftSelection = [
      ...formData.selectedGifts,
      formData.customGiftIdea.trim() ? `Custom: ${formData.customGiftIdea.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    let excelOk = false;
    const submissionId = formData.id || createUniqueRsvpId();

    // Prevent submitting any gift that was just pledged locally or by another guest
    const conflictingLocal = formData.selectedGifts.filter(
      (gift) => !unlimitedGiftLabels.has(gift) && pledgedGifts.includes(gift)
    );
    if (conflictingLocal.length > 0) {
      setFormData((prev) => ({
        ...prev,
        selectedGifts: prev.selectedGifts.filter((g) => !pledgedGifts.includes(g)),
      }));
      setIsSubmitting(false);
      showAlreadyPledgedPrompt(conflictingLocal[0]);
      return;
    }

    const payload = {
      id: submissionId,
      guestName: formData.guestName,
      guestCount: formData.guestCount,
      attendance: formData.attendance,
      songRequest: formData.songRequest,
      selectedGifts: formData.selectedGifts,
      giftSelection: combinedGiftSelection,
      aadharFileName: formData.aadharFileName,
      aadharBase64: formData.aadharBase64,
      aadharFiles: formData.aadharFiles.map((f) => ({
        fileName: f.fileName,
        mimeType: f.mimeType,
        base64: f.base64,
      })),
    };

    let apiConflict: { alreadyPledged: string[]; pledgedGifts: string[] } | null = null;
    let apiOk = false;

    try {
      const apiResp = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = apiResp.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await apiResp.json();
        if (apiResp.status === 409 || json?.conflict) {
          apiConflict = {
            alreadyPledged: Array.isArray(json?.alreadyPledged) ? json.alreadyPledged : [],
            pledgedGifts: Array.isArray(json?.pledgedGifts) ? json.pledgedGifts : [],
          };
        } else if (apiResp.ok && json?.ok) {
          apiOk = true;
          if (Array.isArray(json?.pledgedGifts)) {
            mergePledgedGifts(json.pledgedGifts);
          }
        }
      }
    } catch {
      // ignore if local/netlify endpoint unreachable
    }

    if (apiConflict) {
      if (apiConflict.pledgedGifts.length > 0) {
        mergePledgedGifts(apiConflict.pledgedGifts);
      }
      setFormData((prev) => ({
        ...prev,
        selectedGifts: prev.selectedGifts.filter(
          (g) => !apiConflict!.alreadyPledged.includes(g) && !apiConflict!.pledgedGifts.includes(g)
        ),
      }));
      setIsSubmitting(false);
      showAlreadyPledgedPrompt(apiConflict.alreadyPledged[0] || formData.selectedGifts[0] || 'This gift');
      return;
    }

    const tasks: Array<Promise<boolean>> = [Promise.resolve(apiOk)];

    let cloudConflict: { alreadyPledged: string[]; pledgedGifts: string[] } | null = null;
    let cloudErrorMsg: string | null = null;

    // Send simultaneously to Google Sheets / Drive Web App when configured
    if (rsvpCloudWebhookUrl) {
      tasks.push(
        fetch(rsvpCloudWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        })
          .then(async (resp) => {
            if (!resp.ok) return false;
            const json = await resp.json().catch(() => ({ ok: true }));
            if (json?.conflict) {
              cloudConflict = {
                alreadyPledged: Array.isArray(json?.alreadyPledged) ? json.alreadyPledged : [],
                pledgedGifts: Array.isArray(json?.pledgedGifts) ? json.pledgedGifts : [],
              };
              return false;
            }
            if (json?.ok === false) {
              cloudErrorMsg = typeof json?.error === 'string' ? json.error : 'Unable to save RSVP to cloud sheet.';
              return false;
            }
            if (Array.isArray(json?.pledgedGifts)) {
              mergePledgedGifts(json.pledgedGifts);
            }
            return true;
          })
          .catch(async () => {
            // Fallback to no-cors fire-and-forget if browser blocks redirect response headers
            try {
              await fetch(rsvpCloudWebhookUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload),
              });
              return true;
            } catch {
              return false;
            }
          })
      );
    }

    const results = await Promise.all(tasks);
    excelOk = results.some(Boolean);

    if (cloudConflict) {
      const conflictData: { alreadyPledged: string[]; pledgedGifts: string[] } = cloudConflict;
      if (conflictData.pledgedGifts.length > 0) {
        mergePledgedGifts(conflictData.pledgedGifts);
      }
      setFormData((prev) => ({
        ...prev,
        selectedGifts: prev.selectedGifts.filter(
          (g) => !conflictData.alreadyPledged.includes(g) && !conflictData.pledgedGifts.includes(g)
        ),
      }));
      setIsSubmitting(false);
      showAlreadyPledgedPrompt(conflictData.alreadyPledged[0] || formData.selectedGifts[0] || 'This gift');
      return;
    }

    if (!excelOk && cloudErrorMsg) {
      setSubmitError(`Could not save RSVP: ${cloudErrorMsg}`);
      setIsSubmitting(false);
      return;
    }

    // Store lightweight copy in localStorage (excluding large base64 blobs)
    try {
      const { aadharBase64: _omit, aadharFiles: _omitList, ...lightweightCopy } = formData;
      localStorage.setItem(
        'vr_wedding_rsvp',
        JSON.stringify({
          ...lightweightCopy,
          aadharCount: formData.aadharFiles.length,
          id: submissionId,
          giftSelection: combinedGiftSelection,
          updatedAt: new Date().toISOString(),
        })
      );
      const exclusiveSelected = formData.selectedGifts.filter((g) => !unlimitedGiftLabels.has(g));
      if (exclusiveSelected.length > 0) {
        mergePledgedGifts(exclusiveSelected);
      }
    } catch {
      // ignore
    }

    setSyncedToExcel(excelOk);
    setIsSubmitting(false);
    setIsSubmitted(true);
    audioEngine.playCelebrationChime();

    confetti({
      particleCount: 75,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#F7D6E0', '#FDE6A8', '#E09F3E', '#B83B64'],
    });
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <section id="rsvp" className="py-14 sm:py-20 md:py-28 px-4 bg-cream-100 relative overflow-hidden">
      {/* Viewport-floating prompt when someone taps an already-pledged gift */}
      <AnimatePresence>
        {giftPromptMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="alertdialog"
            aria-live="assertive"
            className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-md p-4 rounded-2xl bg-white border-2 border-blush-400 shadow-2xl flex items-start gap-3 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-blush-100 border border-blush-300 text-blush-600 flex items-center justify-center shrink-0 mt-0.5">
              <Gift className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-sans font-bold text-blush-700 leading-snug">
                {giftPromptMessage.message}
              </p>
              <p className="text-xs font-sans text-charcoal-muted mt-1">
                &ldquo;{giftPromptMessage.item}&rdquo; has already been chosen — pick another gem from the list!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setGiftPromptMessage(null)}
              className="text-blush-500 hover:text-blush-700 text-sm font-bold px-2 py-0.5 rounded-lg shrink-0 cursor-pointer"
              aria-label="Dismiss gift alert"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-2xl mx-auto text-center">
        {/* Header */}
        <GlideIn direction="up" distance={30}>
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/80 border border-blush-200 shadow-sm text-[10px] sm:text-xs font-sans font-semibold text-blush-600 tracking-wider sm:tracking-widest uppercase mb-4 max-w-full">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
            <span>॥ उपस्थिति सूचना · RSVP ॥</span>
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-marigold-500 shrink-0" />
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal tracking-tight">
            Are You Coming?
          </h2>

          <p className="text-sm md:text-base font-serif italic text-charcoal-soft mt-2.5 max-w-lg mx-auto">
            "Together with our families, we can't wait to celebrate amidst the misty Kumaon hills."
          </p>
        </GlideIn>

        <GlideIn direction="scale" distance={35} delay={0.15}>
          <div ref={rsvpCardRef} className="mt-8 scroll-mt-6">
            {isSubmitted ? (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="p-6 sm:p-10 rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-xl text-center"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-charcoal">
                  We're So Excited to Have You!
                </h3>

                <p className="text-sm text-charcoal-soft font-sans mt-2 max-w-md mx-auto">
                  Thank you, <span className="font-bold text-blush-600">{formData.guestName}</span>! Your RSVP has been confirmed for{' '}
                  {formData.guestCount} {parseInt(formData.guestCount) > 1 ? 'guests' : 'guest'}.
                </p>

                {syncedToExcel && (
                  <p className="mt-2 text-[11px] font-sans font-semibold text-emerald-700 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>RSVP &amp; check-in KYC details recorded</span>
                  </p>
                )}

                <div className="mt-5 p-4 rounded-2xl bg-cream-50 border border-marigold-200 max-w-md mx-auto text-xs text-charcoal-muted font-sans">
                  Pack your warmest shawls and comfortable dancing shoes. Jim Corbett awaits! 🏔️✨
                </div>

                {/* =================================================================
                    JOIN THE WEDDING PARTY SECTION (WhatsApp Group Link)
                    ================================================================= */}
                <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-50 via-cream-50 to-marigold-50 border-2 border-emerald-300/80 shadow-md text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    <span>Official Guest Crew</span>
                  </div>

                  <h4 className="text-xl sm:text-2xl font-serif font-bold text-charcoal">
                    {whatsappPartyGroup.title} 🥳
                  </h4>

                  <p className="text-xs sm:text-sm font-sans text-charcoal-soft mt-1.5 max-w-md mx-auto leading-relaxed">
                    {whatsappPartyGroup.description}
                  </p>

                  {/* Primary Join CTA */}
                  <div className="mt-4">
                    <a
                      href={whatsappPartyGroup.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 rounded-full bg-[#1F8A4C] hover:bg-[#176B3A] text-white font-sans font-bold text-xs sm:text-sm tracking-wider uppercase shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all"
                    >
                      <span>Join Wedding Party on WhatsApp</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>

                  {/* Displayed Link Box with 1-click Copy */}
                  <div className="mt-4 p-2.5 sm:p-3 rounded-xl bg-white border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-left">
                    <a
                      href={whatsappPartyGroup.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] sm:text-xs font-mono text-emerald-800 hover:underline break-all text-center sm:text-left"
                    >
                      {whatsappPartyGroup.url}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyWhatsappLink}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-sans font-semibold shrink-0 transition-colors cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setFormData({
                      id: createUniqueRsvpId(),
                      guestName: '',
                      guestCount: '2',
                      attendance: 'both',
                      songRequest: '',
                      selectedGifts: [],
                      customGiftIdea: '',
                      aadharFileName: '',
                      aadharFileSize: 0,
                      aadharMimeType: '',
                      aadharBase64: '',
                      aadharFiles: [],
                      honeyPot: '',
                    });
                    if (fileInputRef.current) fileInputRef.current.value = '';
                    setAadharError(null);
                    setSubmitError(null);
                    setIsSubmitted(false);
                    setIsExpanded(true);
                  }}
                  className="mt-6 text-xs font-semibold text-blush-600 underline underline-offset-4 cursor-pointer"
                >
                  Submit Another RSVP
                </button>
              </motion.div>
            ) : (
              <div className="p-5 sm:p-8 md:p-10 rounded-3xl bg-white/95 border-2 border-blush-300 shadow-xl relative overflow-hidden">
                {/* "I'm Coming" Button */}
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="group relative inline-flex items-center justify-center gap-2.5 sm:gap-3 px-7 sm:px-12 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-blush-500 via-blush-600 to-marigold-500 hover:from-blush-600 hover:to-marigold-600 text-white font-sans font-bold text-xs sm:text-sm tracking-[0.16em] sm:tracking-[0.2em] uppercase shadow-lg shadow-blush-500/30 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer border border-white/80"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>{isExpanded ? 'Hide Details' : "I'm Coming!"}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                <p className="text-[11px] sm:text-xs font-serif italic text-charcoal-muted mt-3">
                  {isExpanded ? 'Please provide your guest details below' : 'Tap above to fill in your guest details'}
                </p>

                {/* Unfolded Details Section */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -10 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -10 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden pt-8 mt-6 border-t border-blush-100 text-left"
                    >
                      <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Honeypot */}
                        <input
                          type="text"
                          name="honeyPot"
                          value={formData.honeyPot}
                          onChange={(e) => setFormData({ ...formData, honeyPot: e.target.value })}
                          tabIndex={-1}
                          autoComplete="off"
                          className="hidden"
                          aria-hidden="true"
                        />

                        {/* Guest Name */}
                        <div>
                          <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-blush-500" />
                            Your Name (or Family Name) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Ananya & Kunal Sharma"
                            value={formData.guestName}
                            onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                            className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                          />
                        </div>

                        {/* Number of Guests & Attendance Selection */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-marigold-600" />
                              Number of Guests *
                            </label>
                            <select
                              value={formData.guestCount}
                              onChange={(e) => setFormData({ ...formData, guestCount: e.target.value })}
                              className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                            >
                              <option value="1">1 Person (Just me)</option>
                              <option value="2">2 People (Couple / +1)</option>
                              <option value="3">3 People</option>
                              <option value="4">4 People (Family)</option>
                              <option value="5">5+ People</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                              <CalendarCheck className="w-3.5 h-3.5 text-blush-500" />
                              Ceremony Attendance *
                            </label>
                            <select
                              value={formData.attendance}
                              onChange={(e) => setFormData({ ...formData, attendance: e.target.value })}
                              className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                            >
                              <option value="both">Both Days (30th & 31st Jan)</option>
                              <option value="day1">Day 1 Only (Mehendi & Sangeet)</option>
                              <option value="day2">Day 2 Only (Wedding & Pheras)</option>
                            </select>
                          </div>
                        </div>

                        {/* Song Request */}
                        <div>
                          <label className="block text-xs font-sans font-bold uppercase tracking-wider text-charcoal mb-2 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-blush-500" />
                            Sangeet Dance Song Recommendation
                          </label>
                          <input
                            type="text"
                            placeholder="Which banger will get you dancing by the bonfire?"
                            value={formData.songRequest}
                            onChange={(e) => setFormData({ ...formData, songRequest: e.target.value })}
                            className="w-full px-4 py-3 text-base sm:text-sm rounded-xl border border-blush-300 focus:outline-none focus:ring-2 focus:ring-blush-400 bg-cream-50 text-charcoal"
                          />
                        </div>

                        {/* =========================================================
                            AADHAR CARD UPLOAD SECTION (Resort Check-In KYC - Supports Multiple)
                            ========================================================= */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-cream-50 border border-blush-200/90">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="text-xs font-sans font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-kumaon-pine shrink-0" />
                              <span>Upload Aadhar Card(s) (Resort Check-In KYC) *</span>
                            </label>
                            {formData.aadharFiles.length > 0 && (
                              <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                                {formData.aadharFiles.length} {formData.aadharFiles.length === 1 ? 'file' : 'files'} attached
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-sans text-charcoal-muted mb-3">
                            Required by Virasat Resort for speedy express key-card handover. Select one or multiple files if registering for family or a group (JPG, PNG, or PDF · max 8 MB each).
                          </p>

                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*,.pdf,application/pdf"
                            onChange={handleAadharChange}
                            className="hidden"
                            id="aadhar-upload-input"
                          />

                          {formData.aadharFiles.length === 0 ? (
                            <label
                              htmlFor="aadhar-upload-input"
                              className="flex flex-col items-center justify-center gap-2 py-5 px-4 rounded-xl border-2 border-dashed border-blush-300 hover:border-blush-500 bg-white/80 hover:bg-blush-50/40 cursor-pointer transition-colors text-center"
                            >
                              <div className="w-10 h-10 rounded-full bg-blush-100 text-blush-600 flex items-center justify-center">
                                <Upload className="w-5 h-5" />
                              </div>
                              <span className="text-xs sm:text-sm font-sans font-semibold text-charcoal">
                                Tap to upload Aadhar Card photo(s) or PDF(s)
                              </span>
                              <span className="text-[11px] font-sans text-charcoal-muted">
                                You can choose multiple files at once or add them one by one
                              </span>
                            </label>
                          ) : (
                            <div className="space-y-2.5">
                              {formData.aadharFiles.map((fileItem, idx) => (
                                <div
                                  key={fileItem.id}
                                  className="flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-xl bg-white border border-emerald-300 shadow-sm"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    {fileItem.base64 && fileItem.mimeType.startsWith('image/') ? (
                                      <img
                                        src={fileItem.base64}
                                        alt={`Aadhar Preview ${idx + 1}`}
                                        className="w-11 h-11 rounded-lg object-cover border border-blush-200 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-11 h-11 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                        <FileCheck2 className="w-5 h-5" />
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <p className="text-xs font-sans font-bold text-charcoal truncate">
                                        {idx + 1}. {fileItem.fileName}
                                      </p>
                                      <p className="text-[11px] font-sans text-emerald-700 font-medium">
                                        Ready to submit {fileItem.fileSize ? `· ${formatBytes(fileItem.fileSize)}` : ''}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveAadharItem(fileItem.id)}
                                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                                    aria-label={`Remove ${fileItem.fileName}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <label
                                  htmlFor="aadhar-upload-input"
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-blush-50 border border-blush-300 text-xs font-sans font-semibold text-blush-700 cursor-pointer transition-colors shadow-sm"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  <span>+ Add More Aadhar Cards</span>
                                </label>
                                {formData.aadharFiles.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={handleClearAadhar}
                                    className="text-[11px] font-sans font-semibold text-rose-600 hover:underline px-2 py-1 cursor-pointer"
                                  >
                                    Clear All
                                  </button>
                                )}
                              </div>
                            </div>
                          )}

                          {aadharError && (
                            <p className="text-xs text-rose-600 font-semibold mt-2">{aadharError}</p>
                          )}
                        </div>

                        {/* =========================================================
                            QUIRKY & FUNNY GIFT RECOMMENDATION WISHLIST SECTION
                            ========================================================= */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-marigold-50/70 via-cream-50 to-blush-50/60 border border-marigold-300/80">
                          <div className="flex items-start gap-2.5 mb-2">
                            <div className="w-8 h-8 rounded-xl bg-marigold-100 border border-marigold-300 flex items-center justify-center text-marigold-700 shrink-0 mt-0.5">
                              <Gift className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-sm sm:text-base font-serif font-bold text-charcoal">
                                The &ldquo;Please Don&apos;t Gift Us Another Toaster&rdquo; Wishlist
                              </h4>
                              <p className="text-[11px] sm:text-xs font-serif italic text-charcoal-soft mt-0.5 leading-relaxed">
                                Your presence in the hills is honestly our favourite gift — but if your mausi insists you shouldn&apos;t arrive empty-handed, call dibs on one of our shamelessly curated picks below:
                              </p>
                            </div>
                          </div>

                          <AnimatePresence>
                            {giftPromptMessage && (
                              <motion.div
                                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                transition={{ duration: 0.2 }}
                                role="alert"
                                className="mt-3 p-3 rounded-xl bg-blush-50 border border-blush-300 shadow-sm flex items-start justify-between gap-2.5 text-left"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-sans font-bold text-blush-700 leading-snug">
                                    {giftPromptMessage.message}
                                  </p>
                                  <p className="text-[11px] font-sans text-charcoal-muted mt-0.5">
                                    &ldquo;{giftPromptMessage.item}&rdquo; is already spoken for — pick another gem from the list!
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setGiftPromptMessage(null)}
                                  className="text-blush-500 hover:text-blush-700 text-xs font-bold px-1.5 py-0.5 rounded-md shrink-0 cursor-pointer"
                                  aria-label="Dismiss gift alert"
                                >
                                  ✕
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3.5 max-h-[380px] overflow-y-auto pr-1">
                              {
                                [
                                  ...giftWishlist.filter(
                                    (item) =>
                                      !Boolean((item as { allowMultiple?: boolean }).allowMultiple) &&
                                      pledgedGifts.includes(item.label)
                                  ),
                                  ...giftWishlist.filter(
                                    (item) =>
                                      Boolean((item as { allowMultiple?: boolean }).allowMultiple) ||
                                      !pledgedGifts.includes(item.label)
                                  ),
                                ].map((item) => {
                                  const isUnlimited = Boolean((item as { allowMultiple?: boolean }).allowMultiple);
                                  const isPledged = !isUnlimited && pledgedGifts.includes(item.label);
                                  const isChecked = !isPledged && formData.selectedGifts.includes(item.label);
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => toggleGiftOption(item.label)}
                                      aria-pressed={isChecked}
                                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${isPledged
                                        ? 'bg-cream-100/90 border-marigold-200/80 opacity-85 hover:opacity-100 hover:border-blush-300'
                                        : isChecked
                                          ? 'bg-white border-blush-500 ring-2 ring-blush-300/60 shadow-sm'
                                          : 'bg-white/80 hover:bg-white border-marigold-200/80'
                                        }`}
                                    >
                                      <span
                                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center shrink-0 text-[10px] font-bold transition-colors ${isPledged
                                          ? 'bg-marigold-100 border-marigold-300 text-marigold-700'
                                          : isChecked
                                            ? 'bg-blush-500 border-blush-500 text-white'
                                            : 'border-blush-300 bg-cream-50'
                                          }`}
                                      >
                                        {isPledged ? '•' : isChecked ? '✓' : ''}
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                          <p
                                            className={`text-xs sm:text-sm font-sans font-semibold leading-snug ${isPledged ? 'text-charcoal-muted line-through' : 'text-charcoal'
                                              }`}
                                          >
                                            {item.label}
                                          </p>
                                          {isPledged && (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-blush-100 text-blush-700 text-[10px] font-sans font-semibold">
                                              Pledged
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] font-serif italic text-charcoal-muted mt-0.5">
                                          {item.quirkyNote}
                                        </p>
                                      </div>
                                    </button>
                                  );
                                })
                              }
                        </div>

                          {/* Custom Quirky Gift Note */}
                          <div className="mt-3">
                            <input
                              type="text"
                              placeholder="Or pitch us your own wild gift idea (optional)..."
                              value={formData.customGiftIdea}
                              onChange={(e) => setFormData({ ...formData, customGiftIdea: e.target.value })}
                              className="w-full px-3.5 py-2.5 text-base sm:text-xs rounded-xl border border-marigold-300 bg-white focus:outline-none focus:ring-2 focus:ring-marigold-400 text-charcoal"
                            />
                          </div>
                        </div>

                        {submitError && (
                          <p className="text-xs text-rose-600 font-semibold text-center">{submitError}</p>
                        )}

                        {/* Submit */}
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full py-3.5 rounded-full bg-blush-500 hover:bg-blush-600 active:scale-95 text-white font-sans text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                          <span>{isSubmitting ? 'Saving RSVP...' : 'Confirm My Reservation'}</span>
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </GlideIn>
      </div>
    </section>
  );
};
