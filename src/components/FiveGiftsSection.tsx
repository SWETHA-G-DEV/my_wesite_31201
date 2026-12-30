import { useState } from "react";
import { Check, Edit3, Gift, Heart, RotateCcw, Sparkles } from "lucide-react";

const STORAGE_KEY = "akilesh_birthday_five_gifts_v1";

interface GiftItem {
  id: string;
  label: string;
  title: string;
  message: string;
  boxGradient: string;
  ribbonColor: string;
}

const DEFAULT_GIFTS: GiftItem[] = [
  {
    id: "special",
    label: "Gift 01",
    title: "Why You're Special ❤️",
    message:
      "You carry a quiet gentleness that makes everyone around you feel safe, heard, and valued. Even without trying, you turn ordinary hours into my favourite part of the day.",
    boxGradient: "from-[#352357] to-[#1D173A]",
    ribbonColor: "#F4A9C7",
  },
  {
    id: "memory",
    label: "Gift 02",
    title: "My Favourite Memory 🌸",
    message:
      "Tap 'Personalize' to write our real favourite memory here — the moment you know we'll smile about for years to come.",
    boxGradient: "from-[#2D2450] to-[#171A3C]",
    ribbonColor: "#E9B4A7",
  },
  {
    id: "love",
    label: "Gift 03",
    title: "Things I Love About You 🥹",
    message:
      "I love your warm laugh, your thoughtful heart, the way you care deeply about the people you love, and the comfort I feel the second I talk to you.",
    boxGradient: "from-[#3A224B] to-[#1B1637]",
    ribbonColor: "#C4B5FD",
  },
  {
    id: "promises",
    label: "Gift 04",
    title: "My Promises to You 💍",
    message:
      "I promise to celebrate your wins the loudest, hold space for you on the hard days, keep laughing with you through the small moments, and remind you often how deeply you are loved.",
    boxGradient: "from-[#272753] to-[#141736]",
    ribbonColor: "#F8E7C8",
  },
  {
    id: "hug",
    label: "Gift 05",
    title: "A Hug Just for You 🤗",
    message:
      "Close your eyes for three quiet seconds and imagine the warmest, tightest hug wrapping around you right now. That's me wishing you the happiest birthday, bujjjukutty.",
    boxGradient: "from-[#40234E] to-[#1C1739]",
    ribbonColor: "#F4A9C7",
  },
];

interface FiveGiftsSectionProps {
  onGiftOpened?: () => void;
}

export function FiveGiftsSection({ onGiftOpened }: FiveGiftsSectionProps) {
  const [gifts, setGifts] = useState<GiftItem[]>(() => {
    if (typeof window === "undefined") return DEFAULT_GIFTS;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GiftItem[];
        if (Array.isArray(parsed) && parsed.length === 5) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_GIFTS;
  });

  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");

  const handleOpenGift = (gift: GiftItem) => {
    const firstTime = !openedIds.includes(gift.id);
    if (firstTime) {
      setOpenedIds((prev) => [...prev, gift.id]);
      if (onGiftOpened) onGiftOpened();
    }
    setSelectedId(gift.id);
    setDraftMessage(gift.message);
    setIsEditing(false);
  };

  const handleSaveMessage = () => {
    if (!selectedId) return;
    const cleaned = draftMessage.trim();
    if (!cleaned) return;
    const next = gifts.map((g) =>
      g.id === selectedId ? { ...g, message: cleaned } : g
    );
    setGifts(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setIsEditing(false);
  };

  const handleReset = () => {
    setGifts(DEFAULT_GIFTS);
    window.localStorage.removeItem(STORAGE_KEY);
    const active = DEFAULT_GIFTS.find((g) => g.id === selectedId);
    if (active) setDraftMessage(active.message);
    setIsEditing(false);
  };

  const selectedGift = gifts.find((g) => g.id === selectedId) || null;

  return (
    <section
      id="gifts"
      aria-labelledby="gifts-heading"
      className="relative z-20 mx-auto max-w-6xl px-6 py-20 lg:py-28"
    >
      <div className="mb-12 text-center">
        <p className="text-xs font-medium tracking-wide text-[#E9B4A7]">
          Section 04 · Five Little Gifts for You
        </p>
        <h2
          id="gifts-heading"
          className="mt-3 text-balance font-display text-3xl font-semibold text-[#F8F3EA] sm:text-4xl"
        >
          Tap Each Gift Box to Unwrap a Secret
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-[#CBC5DC] sm:text-base">
          <span className="tabular-nums">{openedIds.length}</span> of 5 gifts unwrapped
        </p>
      </div>

      {/* 5 Interactive Gift Boxes */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
        {gifts.map((gift) => {
          const isOpen = openedIds.includes(gift.id);
          const isSelected = selectedId === gift.id;

          return (
            <button
              key={gift.id}
              type="button"
              onClick={() => handleOpenGift(gift)}
              aria-pressed={isSelected}
              className={`group flex flex-col items-center rounded-2xl border p-5 text-center transition-all duration-300 cursor-pointer ${
                isSelected
                  ? "border-[#F4A9C7]/60 bg-[#1B193B]/85 shadow-[0_14px_40px_-10px_rgba(244,169,199,0.34)]"
                  : "border-[#E2DAFF]/14 bg-[#0E142D]/68 hover:-translate-y-1 hover:border-[#C4B5FD]/45 hover:bg-[#171B3E]/80"
              }`}
            >
              {/* Animated SVG Gift Box */}
              <div className="relative flex h-24 w-24 items-center justify-center pt-3">
                {isOpen && (
                  <Sparkles
                    aria-hidden="true"
                    className="absolute -top-1 right-1 h-4 w-4 text-[#F8E7C8]"
                  />
                )}
                <svg
                  viewBox="0 0 96 96"
                  className="h-20 w-20 overflow-visible drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
                  aria-hidden="true"
                >
                  {/* Box base */}
                  <rect
                    x="16"
                    y="38"
                    width="64"
                    height="46"
                    rx="7"
                    fill="#261D46"
                    stroke="rgba(255,244,248,0.22)"
                    strokeWidth="1.2"
                  />
                  {/* Vertical ribbon on base */}
                  <rect x="43" y="38" width="10" height="46" fill={gift.ribbonColor} opacity="0.92" />

                  {/* Animated Lid */}
                  <g className={isOpen ? "gift-lid-open" : "transition-transform duration-300 group-hover:-translate-y-1"}>
                    <rect
                      x="11"
                      y="24"
                      width="74"
                      height="16"
                      rx="5"
                      fill="#35265B"
                      stroke="rgba(255,244,248,0.28)"
                      strokeWidth="1.2"
                    />
                    <rect x="43" y="24" width="10" height="16" fill={gift.ribbonColor} />
                    {/* Bow loops */}
                    <path
                      d="M48 24 C34 10 24 18 32 24 Z"
                      fill={gift.ribbonColor}
                    />
                    <path
                      d="M48 24 C62 10 72 18 64 24 Z"
                      fill={gift.ribbonColor}
                    />
                    <circle cx="48" cy="23" r="4" fill="#FFF7FA" />
                  </g>
                </svg>
              </div>

              <span className="mt-2 text-[11px] font-medium tracking-wide text-[#A59EBD]">
                {isOpen ? "Opened" : gift.label}
              </span>
              <span className="mt-1 font-display text-sm font-semibold leading-snug text-[#F8F3EA]">
                {gift.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Revealed Romantic Gift Message Card */}
      {selectedGift && (
        <div className="animate-fade-up midnight-panel-warm mx-auto mt-8 max-w-3xl rounded-3xl p-7 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DAFF]/12 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F4A9C7]/16 text-[#F4A9C7]">
                <Gift className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-[#A59EBD]">{selectedGift.label}</p>
                <h3 className="font-display text-xl font-semibold text-[#F8F3EA] sm:text-2xl">
                  {selectedGift.title}
                </h3>
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setDraftMessage(selectedGift.message);
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D8B4FE] transition-colors hover:text-[#FFF0F6] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Personalize
              </button>
            )}
          </div>

          {isEditing ? (
            <div className="mt-5 space-y-4">
              <textarea
                value={draftMessage}
                onChange={(e) => setDraftMessage(e.target.value)}
                rows={4}
                aria-label="Edit gift message"
                className="w-full rounded-xl border border-[#E2DAFF]/20 bg-[#0A0F24]/80 p-4 text-sm leading-relaxed text-[#F6F2FA] focus:border-[#F4A9C7] focus:outline-none sm:text-base"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs text-[#A59EBD] hover:text-[#F8F3EA] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore defaults
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="rounded-full border border-[#E2DAFF]/20 px-4 py-1.5 text-xs text-[#CBC5DC] hover:text-[#F8F3EA] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveMessage}
                    className="cta-glow inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Save Note
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <p className="text-base leading-relaxed text-[#ECE7F6] sm:text-lg">
                {selectedGift.message}
              </p>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs text-[#F4A9C7]">
                <Heart className="h-3.5 w-3.5 fill-current" />
                <span>Wrapped with love for Bujjjukutty</span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
