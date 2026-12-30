import { useState } from "react";
import { Heart, Sparkles } from "lucide-react";

const HERO_BANNER = "/src/assets/images/midnight_moon_banner_1798267356228.jpg";

interface WelcomeEnvelopeSectionProps {
  isOpened: boolean;
  onOpenSurprise: () => void;
}

export function WelcomeEnvelopeSection({
  isOpened,
  onOpenSurprise,
}: WelcomeEnvelopeSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section
      id="welcome"
      aria-label="Welcome surprise"
      className="relative isolate flex min-h-[90vh] flex-col items-center justify-center overflow-hidden border-b border-[#E2DAFF]/10 px-6 py-20 text-center"
    >
      {/* Dreamy Midnight Moon & Lavender Clouds Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {!heroImgFailed && (
          <img
            src={HERO_BANNER}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-full w-full object-cover object-center opacity-68"
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(14,19,44,0.34)_0%,rgba(5,8,20,0.88)_74%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#040712]/65 via-transparent to-[#040712]" />
      </div>

      {/* Glowing Crescent Moon Accent */}
      <div
        aria-hidden="true"
        className="moon-glow pointer-events-none absolute right-[8%] top-[10%] hidden h-28 w-28 sm:block md:right-[12%] md:h-36 md:w-36"
      >
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(248,243,234,0.32)_0%,rgba(196,181,253,0.16)_46%,transparent_72%)]" />
        <svg viewBox="0 0 120 120" className="relative h-full w-full drop-shadow-[0_0_24px_rgba(248,243,234,0.65)]">
          <path
            d="M78 14A46 46 0 1 0 104 88A36 36 0 1 1 78 14Z"
            fill="#F8F3EA"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        <p className="text-xs font-medium tracking-widest text-[#E9B4A7] sm:text-sm">
          Midnight Stars &amp; Moon · For Akilesh
        </p>

        <h1 className="mt-4 text-balance font-display text-[clamp(2.5rem,5.2vw,4.35rem)] font-semibold leading-[1.1] tracking-tight text-[#F8F3EA]">
          Hey Bujjjukutty... ❤️
        </h1>

        <p className="mt-4 max-w-lg text-lg text-[#DDD7EB] sm:text-xl">
          I made a little universe just for you.
        </p>

        {/* Centered Glowing Romantic Envelope */}
        <button
          type="button"
          onClick={onOpenSurprise}
          aria-label="Open your birthday surprise envelope"
          className="group relative mt-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#F4A9C7]"
        >
          {/* Ambient halo behind envelope */}
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(244,169,199,0.32)_0%,rgba(196,181,253,0.22)_46%,transparent_72%)] transition-transform duration-500 group-hover:scale-110"
          />

          <div
            className={`envelope-float relative mx-auto h-40 w-60 sm:h-48 sm:w-72 ${
              isOpened ? "scale-95 opacity-95" : ""
            }`}
          >
            {/* Envelope body */}
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#E9B4A7]/50 bg-gradient-to-br from-[#231E46] via-[#181B3E] to-[#121530] shadow-[0_24px_60px_-14px_rgba(244,169,199,0.42)]">
              {/* Inner shimmering top paper peeking out */}
              <div
                className={`absolute left-4 right-4 top-3 h-24 rounded-xl bg-gradient-to-b from-[#FFF8F4] to-[#F4E7EE] transition-transform duration-700 ${
                  isOpened ? "-translate-y-7" : "group-hover:-translate-y-2"
                }`}
              />

              {/* Left & right triangular folds */}
              <svg
                viewBox="0 0 288 192"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="envBottom" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#26204A" />
                    <stop offset="100%" stopColor="#141734" />
                  </linearGradient>
                  <linearGradient id="envFlap" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#35285A" />
                    <stop offset="100%" stopColor="#201C42" />
                  </linearGradient>
                </defs>
                {/* Left triangle */}
                <polygon points="0,0 148,108 0,192" fill="#1E1A3D" stroke="rgba(233,180,167,0.22)" strokeWidth="1" />
                {/* Right triangle */}
                <polygon points="288,0 140,108 288,192" fill="#1B1839" stroke="rgba(233,180,167,0.22)" strokeWidth="1" />
                {/* Bottom fold */}
                <polygon points="0,192 144,94 288,192" fill="url(#envBottom)" stroke="rgba(233,180,167,0.28)" strokeWidth="1" />
                {/* Top flap */}
                <polygon
                  points="0,0 288,0 144,110"
                  fill="url(#envFlap)"
                  stroke="rgba(244,169,199,0.45)"
                  strokeWidth="1.2"
                  className="origin-top transition-transform duration-700"
                  style={{
                    transform: isOpened ? "scaleY(-0.55)" : undefined,
                  }}
                />
              </svg>

              {/* Glowing Rose-Gold Heart Wax Seal */}
              <div className="absolute left-1/2 top-[52%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#FFF2F6]/60 bg-gradient-to-br from-[#F4A9C7] via-[#E9B4A7] to-[#C4B5FD] shadow-[0_0_26px_rgba(244,169,199,0.75)] transition-transform duration-300 group-hover:scale-110">
                <Heart className="h-5 w-5 fill-[#2A1633] text-[#2A1633]" />
              </div>
            </div>
          </div>
        </button>

        {/* Primary Animated CTA */}
        <div className="mt-10">
          <button
            type="button"
            onClick={onOpenSurprise}
            className="cta-glow inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-semibold sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            {isOpened ? "Read Your Letter Below 💌" : "Open Your Surprise 💌"}
          </button>
        </div>

        <p className="mt-5 text-xs text-[#A59EBD]">
          A little birthday surprise written under the stars, just for you
        </p>
      </div>
    </section>
  );
}
