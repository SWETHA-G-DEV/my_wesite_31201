import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Gift, Heart, ImagePlus, Trash2, X } from "lucide-react";

const STORAGE_KEY = "akilesh_birthday_photobook_v3";

export interface MemoryPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  dateLabel: string;
}

const DEFAULT_PHOTOS: MemoryPhoto[] = [
  { id: "default-1", dataUrl: "/WhatsApp%20Image%202026-12-30%20at%2011.15.25%20PM%20%281%29.jpeg", caption: "Our sweet memory ❤️", dateLabel: "" },
  { id: "default-2", dataUrl: "/WhatsApp%20Image%202026-12-30%20at%2011.15.25%20PM%20%282%29.jpeg", caption: "Our sweet memory ❤️", dateLabel: "" },
  { id: "default-3", dataUrl: "/WhatsApp%20Image%202026-12-30%20at%2011.15.25%20PM.jpeg", caption: "Our sweet memory ❤️", dateLabel: "" },
  { id: "default-4", dataUrl: "/WhatsApp%20Image%202026-12-30%20at%2011.15.26%20PM%20%281%29.jpeg", caption: "Our sweet memory ❤️", dateLabel: "" },
  { id: "default-5", dataUrl: "/WhatsApp%20Image%202026-12-30%20at%2011.15.26%20PM.jpeg", caption: "Our sweet memory ❤️", dateLabel: "" },
];

function compressImageToDataUrl(file: File, maxDimension = 1080): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = () => reject(new Error("Could not load image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

interface MemoriesGallerySectionProps {
  onFinalSurpriseClick?: () => void;
}

export function MemoriesGallerySection({
  onFinalSurpriseClick,
}: MemoriesGallerySectionProps) {
  const [photos, setPhotos] = useState<MemoryPhoto[]>(() => {
    if (typeof window === "undefined") return DEFAULT_PHOTOS;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MemoryPhoto[];
        if (Array.isArray(parsed)) return parsed.filter((p) => Boolean(p?.dataUrl));
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PHOTOS;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [turnToken, setTurnToken] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const persist = (next: MemoryPhoto[]) => {
    setPhotos(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageNotice(null);
    } catch {
      setStorageNotice("Photo is displayed for this session (browser storage is full).");
    }
  };

  const triggerUpload = (targetId: string | null) => {
    setReplaceId(targetId);
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const dataUrl = await compressImageToDataUrl(file);
      if (replaceId) {
        persist(photos.map((p) => (p.id === replaceId ? { ...p, dataUrl } : p)));
      } else {
        const newPhoto: MemoryPhoto = {
          id: `photo-${Date.now()}`,
          dataUrl,
          caption: "Write a cute caption for this memory ❤️",
          dateLabel: "Add date",
        };
        const next = [...photos, newPhoto];
        persist(next);
        setDirection("next");
        setCurrentIndex(next.length - 1);
        setTurnToken((t) => t + 1);
      }
    } catch {
      setStorageNotice("Could not load that image. Please choose a JPG, PNG, or WebP photo.");
    } finally {
      setReplaceId(null);
    }
  };

  const updateField = (id: string, field: "caption" | "dateLabel", value: string) => {
    persist(photos.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const deletePhoto = (id: string) => {
    const next = photos.filter((p) => p.id !== id);
    persist(next);
    setCurrentIndex((idx) => Math.max(0, Math.min(idx, next.length - 1)));
    setLightboxOpen(false);
  };

  const goPrev = () => {
    if (currentIndex <= 0) return;
    setDirection("prev");
    setCurrentIndex((idx) => Math.max(0, idx - 1));
    setTurnToken((t) => t + 1);
  };

  const goNext = () => {
    if (currentIndex >= photos.length - 1) return;
    setDirection("next");
    setCurrentIndex((idx) => Math.min(photos.length - 1, idx + 1));
    setTurnToken((t) => t + 1);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const activePhoto = photos[currentIndex] || null;
  const isLastPhoto = photos.length === 0 || currentIndex === photos.length - 1;

  return (
    <section
      id="memories"
      aria-labelledby="memories-heading"
      className="relative z-20 mx-auto max-w-5xl px-5 py-20 sm:px-6 lg:py-28"
    >
      <div className="mb-10 text-center">
        <p className="text-xs font-medium tracking-wide text-[#C4B5FD]">
          Section 03 · Our Photo Book
        </p>
        <h2
          id="memories-heading"
          className="mt-3 text-balance font-display text-3xl font-semibold text-[#F8F3EA] sm:text-4xl"
        >
          A Few Memories of Us 📸
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#CBC5DC] sm:text-base">
          Upload your own couple photos to build your private photo book — flip through them one by one.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handleFileSelected(e)}
        className="hidden"
        aria-label="Upload your couple photograph"
      />

      {storageNotice && (
        <p className="mb-5 text-center text-xs text-[#FBD38D]" role="status">
          {storageNotice}
        </p>
      )}

      {/* Single-Page Photo Book */}
      <div className="book-perspective mx-auto max-w-2xl">
        {!activePhoto ? (
          <div className="midnight-panel-warm flex min-h-[420px] flex-col items-center justify-center rounded-3xl p-8 text-center sm:p-12">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-[#E9B4A7]/35 bg-[#1D1B40] shadow-[0_0_32px_rgba(244,169,199,0.25)]">
              <ImagePlus className="h-9 w-9 text-[#F4A9C7]" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#F8F3EA]">
              Your Empty Photo Book Awaits
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CBC5DC]">
              Only photos you upload appear here — no random pictures. Add your first special photograph with Akilesh and write a cute caption underneath.
            </p>
            <button
              type="button"
              onClick={() => triggerUpload(null)}
              className="cta-glow mt-7 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImagePlus className="h-4 w-4" />
              Upload Your First Photo
            </button>
          </div>
        ) : (
          <div
            key={`${activePhoto.id}-${turnToken}`}
            className={`polaroid-card relative rounded-2xl p-5 sm:p-7 ${
              direction === "next" ? "page-enter-next" : "page-enter-prev"
            }`}
          >
            {/* Top photo page header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7B5268]">
              <span className="font-medium">
                Photo {currentIndex + 1} of {photos.length}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => triggerUpload(null)}
                  className="inline-flex items-center gap-1 font-medium text-[#5D2A52] hover:text-[#2A1A32] cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Add Photo
                </button>
                <button
                  type="button"
                  onClick={() => triggerUpload(activePhoto.id)}
                  className="text-[#7B5268] hover:text-[#2A1A32] cursor-pointer"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => deletePhoto(activePhoto.id)}
                  aria-label="Delete this photo"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#9B7E91] hover:bg-black/8 hover:text-[#5D2A52] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Framed Uploaded Photo */}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#161936] cursor-pointer"
              aria-label="Open photo in full view"
            >
              <img
                src={activePhoto.dataUrl}
                alt={activePhoto.caption}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <Heart
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-4 h-6 w-6 fill-[#F4A9C7] text-[#F4A9C7] opacity-0 drop-shadow-md transition-opacity duration-300 group-hover:opacity-100"
              />
            </button>

            {/* Editable Handwritten Caption & Date */}
            <div className="mt-5 text-center">
              <input
                type="text"
                value={activePhoto.caption}
                onChange={(e) => updateField(activePhoto.id, "caption", e.target.value)}
                aria-label="Photo caption"
                className="w-full bg-transparent text-center text-[24px] font-semibold text-[#3C1E33] focus:outline-none focus:underline sm:text-[27px]"
                style={{ fontFamily: "var(--font-handwriting)" }}
              />
              <input
                type="text"
                value={activePhoto.dateLabel}
                onChange={(e) => updateField(activePhoto.id, "dateLabel", e.target.value)}
                aria-label="Photo date"
                className="mt-1 w-full bg-transparent text-center text-xs text-[#8A6A7C] focus:outline-none"
              />
            </div>

            {/* Prev / Next One-by-One Navigation */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#C79FB0]/30 pt-5">
              <button
                type="button"
                onClick={goPrev}
                disabled={currentIndex === 0}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-[#B98DA2]/55 bg-white/75 px-5 py-2 text-sm font-semibold text-[#4E2840] transition-colors hover:bg-[#F7E5EC] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <button
                type="button"
                onClick={goNext}
                disabled={currentIndex >= photos.length - 1}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#5D2A52] to-[#3B2150] px-5 py-2 text-sm font-semibold text-[#FFF7FA] transition-opacity hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Show "One Last Surprise, Bujji Kutty! 🎁" button after the last photo (or below empty book) */}
        {isLastPhoto && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={onFinalSurpriseClick}
              className="cta-glow inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-semibold sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gift className="h-4 w-4" />
              One Last Surprise, Bujji Kutty! 🎁
            </button>
          </div>
        )}
      </div>

      {/* Full-Screen Lightbox */}
      {lightboxOpen && activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040611]/92 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E2DAFF]/25 bg-[#121735]/85 text-[#F8F3EA] hover:border-[#F4A9C7] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                disabled={currentIndex === 0}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2DAFF]/25 bg-[#121735]/85 text-[#F8F3EA] disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                disabled={currentIndex >= photos.length - 1}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2DAFF]/25 bg-[#121735]/85 text-[#F8F3EA] disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <figure
            className="animate-fade-up max-h-[88vh] max-w-3xl rounded-xl bg-[#FCF8F5] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.dataUrl}
              alt={activePhoto.caption}
              className="max-h-[68vh] w-auto max-w-full rounded-md object-contain"
            />
            <figcaption className="mt-4 text-center">
              <p
                className="text-2xl font-semibold text-[#3C1E33]"
                style={{ fontFamily: "var(--font-handwriting)" }}
              >
                {activePhoto.caption}
              </p>
              <p className="mt-1 text-xs text-[#8A6A7C]">{activePhoto.dateLabel}</p>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}

