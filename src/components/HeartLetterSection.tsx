import { useEffect, useState } from "react";
import { BookOpen, Check, Edit3, Heart, RotateCcw, Sparkles } from "lucide-react";

const STORAGE_KEY = "akilesh_birthday_diary_pages_v1";

export interface DiaryPage {
  number: number;
  chapterTitle: string;
  body: string;
  signature?: string;
}

const DEFAULT_PAGES: DiaryPage[] = [
  {
    number: 1,
    chapterTitle: "Happy Birthday Wishes",
    body: `Happy Birthday, My Thangameyy! ❤️✨

First of all, I wish you a lifetime filled with happiness, love and beautiful moments. I hope you always keep smiling, because your happiness means the world to me. 🥹💗`,
  },
  {
    number: 2,
    chapterTitle: "Always Beside You",
    body: `No matter what life brings us, whether it's good times or difficult situations, I promise I'll always stand beside you. Whatever happens, we'll face everything together. Remember, you never have to face anything alone. You have me, always. 💞`,
  },
  {
    number: 3,
    chapterTitle: "Take Care of Yourself",
    body: `Please take good care of your health, my love. Eat properly, sleep well and don't forget to take care of yourself. Your health and happiness are so important to me. 🤩❤️`,
  },
  {
    number: 4,
    chapterTitle: "One Small Request, Sirrr! 😂",
    body: `And sirrr, one small request! 😂 Please call me sometimes and spend a little time talking to me. You're not a single boy anymore, sir! You're a lover boy now. Think about the girl who loves you so much and waits to hear your voice! At least once a week, please call me. Is that too much to ask, sir? 😂💕`,
  },
  {
    number: 5,
    chapterTitle: "Keep Chasing Your Dreams",
    body: `Keep working hard and chasing your dreams. I truly believe that all your efforts will turn into success one day. Never give up on yourself. Keep learning new things, exploring the world and enjoying every single day of your beautiful life. You deserve all the success and happiness in this world. 😍🌍`,
  },
  {
    number: 6,
    chapterTitle: "Forever Supporting You",
    body: `And remember, no matter how busy life gets or how many challenges come our way, I'll always be there cheering for you, supporting you and loving you. I'll be your biggest supporter, your comfort person and your forever partner. 💖`,
  },
  {
    number: 7,
    chapterTitle: "Thankful to God for You",
    body: `I LOVE YOU SO MUCH, MY THANGAMEYY! ❤️‍🩹🥰

Getting you in my life is one of the biggest gifts I've ever received. Sometimes I wonder how lucky I am to have someone like you. Choosing to love you was one of the most beautiful decisions I've ever made in my life. And for bringing you into my life, I have nothing but gratitude to God. Thank you, God, for giving me someone as special as him. 😘`,
  },
  {
    number: 8,
    chapterTitle: "Our Future & Forever Promises",
    body: `One more thing, my love. I don't know exactly what the future holds, but I know one thing for sure: I want to make countless beautiful memories with you. I want to celebrate your happiness, hold your hand through difficult days and grow together with you. I hope we keep choosing each other, every single day. 🥹💍`,
  },
  {
    number: 9,
    chapterTitle: "Happy Birthday, My Bujji Kutty!",
    body: `Once again, many more happy returns of the day, my Bujji Kutty! 👥💗`,
    signature: "With lots of love, always yours ❤️",
  },
];

interface HeartLetterSectionProps {
  autoOpenSignal: number;
  onLetterOpened?: () => void;
  onFinishReading?: () => void;
}

export function HeartLetterSection({
  autoOpenSignal,
  onLetterOpened,
  onFinishReading,
}: HeartLetterSectionProps) {
  // 0 = Cover, 1..9 = Individual letter pages
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [direction, setDirection] = useState<"open" | "next" | "prev">("open");
  const [turnToken, setTurnToken] = useState(0);

  const [pages, setPages] = useState<DiaryPage[]>(() => {
    if (typeof window === "undefined") return DEFAULT_PAGES;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DiaryPage[];
        if (Array.isArray(parsed) && parsed.length === 9) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PAGES;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [draftBody, setDraftBody] = useState("");

  const totalPages = pages.length; // 9
  const activePage = currentPage >= 1 ? pages[currentPage - 1] : null;

  // Open directly to Page 1 when the visitor clicks "Open Your Surprise" from welcome hero
  useEffect(() => {
    if (autoOpenSignal > 0 && currentPage === 0) {
      const timer = window.setTimeout(() => {
        setDirection("open");
        setCurrentPage(1);
        setTurnToken((t) => t + 1);
      }, 300);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenSignal]);

  const goOpenBook = () => {
    setDirection("open");
    setCurrentPage(1);
    setTurnToken((t) => t + 1);
    setIsEditing(false);
    if (onLetterOpened) onLetterOpened();
  };

  const goNext = () => {
    if (currentPage >= totalPages) return;
    setIsEditing(false);
    setDirection("next");
    setCurrentPage((p) => Math.min(totalPages, p + 1));
    setTurnToken((t) => t + 1);
  };

  const goPrev = () => {
    if (currentPage <= 1) return;
    setIsEditing(false);
    setDirection("prev");
    setCurrentPage((p) => Math.max(1, p - 1));
    setTurnToken((t) => t + 1);
  };

  const goToCover = () => {
    setIsEditing(false);
    setDirection("prev");
    setCurrentPage(0);
    setTurnToken((t) => t + 1);
  };

  const handleFinish = () => {
    setIsEditing(false);
    if (onFinishReading) {
      onFinishReading();
    }
  };

  const startEditPage = () => {
    if (!activePage) return;
    setDraftBody(activePage.body);
    setIsEditing(true);
  };

  const saveEditPage = () => {
    if (!activePage) return;
    const cleaned = draftBody.trim();
    if (!cleaned) return;
    const next = pages.map((p) =>
      p.number === activePage.number ? { ...p, body: cleaned } : p
    );
    setPages(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setIsEditing(false);
  };

  const resetPages = () => {
    setPages(DEFAULT_PAGES);
    window.localStorage.removeItem(STORAGE_KEY);
    if (activePage) {
      setDraftBody(DEFAULT_PAGES[activePage.number - 1].body);
    }
    setIsEditing(false);
  };

  // Keyboard navigation when viewing inside the book
  useEffect(() => {
    if (currentPage === 0 || isEditing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const animationClass =
    direction === "next"
      ? "page-enter-next"
      : direction === "prev"
        ? "page-enter-prev"
        : "book-open-enter";

  return (
    <section
      id="letter"
      aria-labelledby="letter-heading"
      className="relative z-20 mx-auto max-w-5xl px-5 py-20 sm:px-6 lg:py-28"
    >
      {/* Glowing Crescent Moon Accent */}
      <div
        aria-hidden="true"
        className="moon-glow pointer-events-none absolute right-2 top-8 h-24 w-24 opacity-60 sm:right-8 sm:h-32 sm:w-32"
      >
        <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-[0_0_24px_rgba(248,243,234,0.52)]">
          <path d="M78 14A46 46 0 1 0 104 88A36 36 0 1 1 78 14Z" fill="#F8F3EA" />
        </svg>
      </div>

      {/* Section Intro */}
      <div className="relative z-10 text-center">
        <p className="text-xs font-medium tracking-wide text-[#E9B4A7]">
          Section 02 · Interactive Birthday Diary
        </p>
        <h2
          id="letter-heading"
          className="mt-3 text-balance font-display text-3xl font-semibold text-[#F8F3EA] sm:text-4xl"
        >
          A Letter From My Heart, My Thangameyy ❤️
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#CBC5DC] sm:text-base">
          {currentPage === 0
            ? "Open the book to read nine little pages written just for Akilesh."
            : "Turn each page slowly — one heartfelt note at a time."}
        </p>
      </div>

      {/* Book Stage */}
      <div className="book-perspective relative mx-auto mt-12 flex max-w-2xl flex-col items-center">
        {/* Ambient tiny floating hearts & glowing stars around the diary */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-8 -inset-y-6 hidden sm:block"
        >
          <Heart
            className="heart-rise absolute -left-2 bottom-24 h-4 w-4 fill-[#F4A9C7] text-[#F4A9C7]"
            style={{ animationDelay: "0s" }}
          />
          <Heart
            className="heart-rise absolute -right-1 bottom-32 h-3.5 w-3.5 fill-[#FDE2E9] text-[#FDE2E9]"
            style={{ animationDelay: "1.3s" }}
          />
          <Sparkles
            className="moon-glow absolute right-2 top-6 h-4 w-4 text-[#F8E7C8]"
            style={{ animationDelay: "0.6s" }}
          />
          <Sparkles
            className="moon-glow absolute left-1 top-10 h-4 w-4 text-[#C4B5FD]"
            style={{ animationDelay: "1.9s" }}
          />
        </div>

        {/* COVER PAGE */}
        {currentPage === 0 && (
          <div
            key={`cover-${turnToken}`}
            className="diary-cover relative flex min-h-[470px] w-full max-w-[460px] flex-col items-center justify-between overflow-hidden rounded-r-3xl rounded-l-xl px-8 py-12 text-center sm:min-h-[530px] sm:px-12"
          >
            {/* Subtle book spine groove */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-5 top-0 w-px bg-gradient-to-b from-transparent via-[#E9B4A7]/35 to-transparent"
            />
            {/* Delicate corner ornaments */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-r-2xl rounded-l-lg border border-[#E9B4A7]/28"
            />

            <div className="relative z-10 flex items-center gap-2 text-[11px] font-medium tracking-widest text-[#E9B4A7]/90">
              <Sparkles className="h-3.5 w-3.5" />
              <span>MIDNIGHT EDITION · FOR AKILESH</span>
              <Sparkles className="h-3.5 w-3.5" />
            </div>

            {/* Center Glowing Crescent Moon & Hearts Emblem */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
                <div
                  aria-hidden="true"
                  className="moon-glow absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(248,243,234,0.34)_0%,rgba(244,169,199,0.2)_48%,transparent_72%)]"
                />
                <svg
                  viewBox="0 0 120 120"
                  className="relative h-20 w-20 drop-shadow-[0_0_20px_rgba(248,243,234,0.65)]"
                  aria-hidden="true"
                >
                  <path d="M76 16A44 44 0 1 0 100 84A34 34 0 1 1 76 16Z" fill="#F8F3EA" />
                </svg>
                <Heart className="absolute right-3 top-6 h-5 w-5 fill-[#F4A9C7] text-[#F4A9C7]" />
              </div>

              <h3 className="text-balance font-display text-3xl font-semibold leading-tight text-[#F8F3EA] sm:text-4xl">
                A Special Letter For My Bujji Kutty ❤️
              </h3>

              <p
                className="mt-4 text-xl text-[#E9D8EC] sm:text-2xl"
                style={{ fontFamily: "var(--font-handwriting)" }}
              >
                Written with all my love, just for you.
              </p>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={goOpenBook}
                className="cta-glow inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-semibold sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                Open My Letter 💌
              </button>
              <span className="text-xs text-[#A59EBD]">9 little handwritten pages</span>
            </div>
          </div>
        )}

        {/* INDIVIDUAL LETTER PAGE (1..9) */}
        {activePage && (
          <div className="w-full">
            <article
              key={`page-${activePage.number}-${turnToken}`}
              className={`diary-page relative flex min-h-[470px] w-full flex-col justify-between rounded-r-3xl rounded-l-xl p-6 sm:min-h-[520px] sm:p-11 md:p-12 ${animationClass}`}
            >
              {/* Top Page Meta & Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C79FB0]/35 pb-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#7A4D66]">
                  <span>Page {activePage.number} of {totalPages}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePage.chapterTitle}</span>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={startEditPage}
                      className="inline-flex items-center gap-1 text-[#7A4D66] transition-colors hover:text-[#3A1E32] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={goToCover}
                    className="text-[#8E6A7D] transition-colors hover:text-[#3A1E32] cursor-pointer"
                  >
                    Cover
                  </button>
                </div>
              </div>

              {/* Page Body Content */}
              <div className="my-auto py-8">
                {isEditing ? (
                  <div className="space-y-4">
                    <textarea
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                      rows={8}
                      aria-label={`Edit page ${activePage.number}`}
                      className="w-full rounded-xl border border-[#C79FB0]/55 bg-white/88 p-4 text-[22px] leading-[1.6] text-[#2A1A32] focus:border-[#D8749A] focus:outline-none sm:text-[24px]"
                      style={{ fontFamily: "var(--font-handwriting)" }}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={resetPages}
                        className="inline-flex items-center gap-1.5 text-xs text-[#7B5268] hover:text-[#3D2433] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore original letter
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="rounded-full border border-[#C79FB0]/55 px-4 py-1.5 text-xs font-medium text-[#5A3F51] hover:bg-black/5 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={saveEditPage}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#3A2246] px-5 py-1.5 text-xs font-semibold text-[#FFF7FA] hover:bg-[#4F305F] cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save Page
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className="space-y-5 text-[#2B1B34]"
                    style={{ fontFamily: "var(--font-handwriting)" }}
                  >
                    {activePage.body
                      .split(/\n{2,}/)
                      .map((p) => p.trim())
                      .filter(Boolean)
                      .map((paragraph, idx) => {
                        const isHighlight =
                          activePage.number === 1 && idx === 0
                            ? true
                            : activePage.number === 7 && idx === 0
                              ? true
                              : activePage.number === 9;
                        return (
                          <p
                            key={idx}
                            className={`whitespace-pre-line ${
                              isHighlight
                                ? "text-[28px] font-bold leading-[1.38] text-[#6B2648] sm:text-[34px]"
                                : "text-[23px] font-medium leading-[1.68] sm:text-[27px] sm:leading-[1.72]"
                            }`}
                          >
                            {paragraph}
                          </p>
                        );
                      })}

                    {activePage.signature && (
                      <div className="mt-8 border-t border-[#C79FB0]/35 pt-6 text-right">
                        <p className="text-[26px] font-bold text-[#6B2648] sm:text-[31px]">
                          {activePage.signature}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Subtle Bottom Decorative Heart & Page Progress Dots */}
              <div className="border-t border-[#C79FB0]/30 pt-5">
                <div className="mb-4 flex items-center justify-center gap-1.5" aria-hidden="true">
                  {pages.map((p) => (
                    <span
                      key={p.number}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        p.number === currentPage
                          ? "w-6 bg-[#C25E86]"
                          : p.number < currentPage
                            ? "w-1.5 bg-[#D89BB5]"
                            : "w-1.5 bg-[#DFC7D2]"
                      }`}
                    />
                  ))}
                </div>

                {/* Page Navigation Buttons (Strictly matching prompt rules!) */}
                <div
                  className={`flex flex-wrap items-center gap-3 ${
                    currentPage === 1 ? "justify-end" : "justify-between"
                  }`}
                >
                  {currentPage > 1 && (
                    <button
                      type="button"
                      onClick={goPrev}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#B98DA2]/55 bg-white/70 px-5 py-2 text-sm font-semibold text-[#4E2840] transition-colors hover:bg-[#F7E5EC] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ← Previous Page
                    </button>
                  )}

                  {currentPage < totalPages ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-gradient-to-r from-[#5D2A52] to-[#3B2150] px-6 py-2 text-sm font-semibold text-[#FFF7FA] shadow-[0_8px_22px_-6px_rgba(93,42,82,0.55)] transition-transform hover:-translate-y-0.5 hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Next Page →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinish}
                      className="cta-glow inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-2 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Finish Reading ❤️
                    </button>
                  )}
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
