import { useState } from "react";
import { Flame, Heart, Sparkles } from "lucide-react";

interface BirthdayCakeProps {
  onCelebrate: () => void;
}

const CANDLE_POSITIONS = [88, 124, 160, 196, 232];

export function BirthdayCake({ onCelebrate }: BirthdayCakeProps) {
  const [lit, setLit] = useState<boolean[]>([true, true, true, true, true]);
  const [justExtinguished, setJustExtinguished] = useState<number[]>([]);

  const allOut = lit.every((c) => !c);
  const litCount = lit.filter(Boolean).length;

  const blowCandle = (idx: number) => {
    if (!lit[idx]) return;
    setLit((prev) => {
      const next = [...prev];
      next[idx] = false;
      if (next.every((c) => !c)) {
        onCelebrate();
      }
      return next;
    });
    setJustExtinguished((prev) => [...prev, idx]);
    window.setTimeout(() => {
      setJustExtinguished((prev) => prev.filter((item) => item !== idx));
    }, 1800);
  };

  const blowAll = () => {
    const currentlyLit = lit.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    if (!currentlyLit.length) return;
    setLit([false, false, false, false, false]);
    setJustExtinguished(currentlyLit);
    onCelebrate();
    window.setTimeout(() => {
      setJustExtinguished([]);
    }, 1800);
  };

  const relight = () => {
    setLit([true, true, true, true, true]);
    setJustExtinguished([]);
  };

  return (
    <section
      id="cake"
      aria-labelledby="cake-heading"
      className="relative z-20 mx-auto max-w-6xl px-6 py-20 lg:py-28"
    >
      <div className="midnight-panel-warm relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-14">
        {/* Decorative glowing crescent moon inside night-sky finale card */}
        <div
          aria-hidden="true"
          className="moon-glow pointer-events-none absolute -right-10 -top-10 h-44 w-44 opacity-60"
        >
          <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-[0_0_26px_rgba(248,243,234,0.5)]">
            <path d="M78 14A46 46 0 1 0 104 88A36 36 0 1 1 78 14Z" fill="#F8F3EA" />
          </svg>
        </div>

        <div className="relative z-10 text-center">
          <p className="text-xs font-medium tracking-wide text-[#E9B4A7]">
            Section 06 · The Final Birthday Surprise
          </p>
          <h2
            id="cake-heading"
            className="mt-3 text-balance font-display text-3xl font-semibold text-[#F8F3EA] sm:text-4xl lg:text-[42px]"
          >
            {allOut
              ? "Happy Birthday, My Bujjjukutty! ❤️"
              : "Close Your Eyes & Make a Wish Under the Moon"}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#CBC5DC] sm:text-base">
            {allOut
              ? "Every star tonight is glowing just for you."
              : "Tap each candle to blow it out, or press the button below to reveal your final birthday message."}
          </p>
        </div>

        {/* Centered Interactive Birthday Cake */}
        <div className="relative z-10 mx-auto mt-10 flex w-full max-w-[360px] flex-col items-center">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-4 h-56 w-56 rounded-full transition-opacity duration-700 ${
              litCount > 0 ? "opacity-100" : "opacity-25"
            }`}
            style={{
              background:
                "radial-gradient(circle, rgba(255, 212, 148, 0.3) 0%, rgba(244, 169, 199, 0.16) 45%, transparent 72%)",
            }}
          />

          <svg
            viewBox="0 0 320 260"
            className="relative w-full drop-shadow-[0_24px_42px_rgba(0,0,0,0.55)]"
            role="group"
            aria-label="Interactive birthday cake with five candles"
          >
            <defs>
              <linearGradient id="plateGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9A91B5" />
                <stop offset="50%" stopColor="#F3ECF8" />
                <stop offset="100%" stopColor="#9A91B5" />
              </linearGradient>
              <linearGradient id="bottomTier" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3B2B5C" />
                <stop offset="100%" stopColor="#211A3D" />
              </linearGradient>
              <linearGradient id="topTier" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F8C6DA" />
                <stop offset="100%" stopColor="#DA8EB0" />
              </linearGradient>
              <linearGradient id="icingDrip" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF7FA" />
                <stop offset="100%" stopColor="#F4DFF2" />
              </linearGradient>
              <linearGradient id="flameOuter" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="55%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#FFFBEB" />
              </linearGradient>
            </defs>

            <ellipse cx="160" cy="232" rx="134" ry="18" fill="url(#plateGrad)" opacity="0.92" />
            <ellipse cx="160" cy="228" rx="116" ry="12" fill="#17162E" opacity="0.32" />

            <rect x="48" y="156" width="224" height="72" rx="18" fill="url(#bottomTier)" />
            <path
              d="M48 168 Q66 186 84 168 T120 168 T156 168 T192 168 T228 168 T272 168 L272 156 Q272 146 254 146 L66 146 Q48 146 48 156 Z"
              fill="#C4B5FD"
              opacity="0.9"
            />

            {[82, 128, 160, 192, 238].map((sx, idx) => (
              <circle
                key={sx}
                cx={sx}
                cy={idx % 2 === 0 ? 198 : 208}
                r={idx === 2 ? 4 : 2.8}
                fill="#FDE68A"
                opacity="0.9"
              />
            ))}

            <rect x="74" y="98" width="172" height="58" rx="16" fill="url(#topTier)" />
            <path
              d="M74 108 C86 128 96 106 106 120 C116 134 128 108 142 124 C156 138 172 108 188 122 C202 136 218 110 232 122 C240 128 244 114 246 106 L246 98 C246 90 236 88 226 88 L94 88 C82 88 74 90 74 98 Z"
              fill="url(#icingDrip)"
            />

            {[84, 102, 120, 138, 156, 174, 192, 210, 228].map((px) => (
              <circle key={px} cx={px} cy="154" r="5" fill="#FDE2E9" />
            ))}

            {CANDLE_POSITIONS.map((cx, idx) => {
              const isLit = lit[idx];
              const showSmoke = justExtinguished.includes(idx);
              return (
                <g
                  key={cx}
                  onClick={() => blowCandle(idx)}
                  className={isLit ? "cursor-pointer" : "cursor-default"}
                >
                  <rect x={cx - 14} y={24} width={28} height={70} fill="transparent" />
                  <rect
                    x={cx - 5}
                    y={54}
                    width={10}
                    height={38}
                    rx={3}
                    fill={idx % 2 === 0 ? "#FFF4F8" : "#E9D5FF"}
                  />
                  <line x1={cx - 4} y1={64} x2={cx + 4} y2={70} stroke="#F4A9C7" strokeWidth={2} opacity="0.7" />
                  <line x1={cx - 4} y1={76} x2={cx + 4} y2={82} stroke="#F4A9C7" strokeWidth={2} opacity="0.7" />
                  <line x1={cx} y1={54} x2={cx} y2={48} stroke="#2E2440" strokeWidth={2} />

                  {isLit && (
                    <g className="candle-flame" style={{ animationDelay: `${idx * 0.18}s` }}>
                      <ellipse cx={cx} cy={40} rx={10} ry={13} fill="#FDE68A" opacity="0.28" />
                      <path
                        d={`M${cx} 26 C${cx + 7} 36 ${cx + 7} 45 ${cx} 47 C${cx - 7} 45 ${cx - 7} 36 ${cx} 26 Z`}
                        fill="url(#flameOuter)"
                      />
                      <ellipse cx={cx} cy={41} rx={2.5} ry={4.2} fill="#FFFBEB" />
                    </g>
                  )}

                  {showSmoke && (
                    <g className="smoke-puff">
                      <circle cx={cx} cy={44} r={4} fill="#E5E0F2" opacity="0.55" />
                      <circle cx={cx + 4} cy={38} r={3} fill="#E5E0F2" opacity="0.4" />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          <p className="mt-2 text-xs text-[#A59EBD]">
            <span className="tabular-nums">{litCount}</span> of 5 candles lit
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!allOut ? (
              <button
                type="button"
                onClick={blowAll}
                className="cta-glow inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-8 py-3 text-sm font-semibold sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Make a Wish, Bujjjukutty!
              </button>
            ) : (
              <button
                type="button"
                onClick={relight}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#E9B4A7]/45 bg-[#1B183B]/80 px-7 py-2.5 text-sm font-semibold text-[#F8F3EA] transition-colors hover:border-[#F4A9C7] hover:bg-[#282050] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Flame className="h-4 w-4 text-[#FDE68A]" />
                Relight Candles
              </button>
            )}
          </div>
        </div>

        {/* Exact Final Romantic Birthday Message */}
        {allOut && (
          <div className="animate-fade-up mx-auto mt-10 max-w-2xl rounded-2xl border border-[#F4A9C7]/35 bg-[linear-gradient(155deg,rgba(36,24,62,0.88)_0%,rgba(16,20,46,0.84)_100%)] p-7 text-center sm:p-10">
            <Heart className="mx-auto mb-4 h-7 w-7 fill-[#F4A9C7] text-[#F4A9C7]" />
            <div className="space-y-4 font-display text-lg leading-relaxed text-[#FAF4F8] sm:text-xl">
              <p className="text-2xl font-semibold text-[#F4A9C7]">
                You will always be my brightest star. Happy Birthday, My Love! ❤️
              </p>
              <p>
                You are my favourite person, my happiest thought and my sweetest blessing. I hope this new year brings you endless happiness, success and everything your heart wishes for.
              </p>
              <p>
                No matter how many stars shine in the sky, you&apos;ll always be my brightest one.
              </p>
              <p className="pt-2 font-semibold text-[#F8E7C8]">
                I love you, Akilesh. Forever and always. 🌙❤️
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
