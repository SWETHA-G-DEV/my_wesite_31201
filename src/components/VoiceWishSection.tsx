import { useRef, useState } from "react";
import { Heart, Loader2, Mic, RotateCcw, Square, Upload, Volume2, X } from "lucide-react";

const AVATAR_IMAGE = "/src/assets/images/cute_girl_avatar_1798267358347.jpg";

export const BIRTHDAY_WISH_DISPLAY =
  "Heyyy Akilesh! Happy Birthday, bujjjukuttyyy! 🥳💕 Today is all about you! I hope your day is filled with happiness, laughter, beautiful surprises, and endless love. Keep smiling, keep shining, and never stop chasing your dreams. Someone very special has made this little universe just for you. Have the most magical birthday ever! Mwahhh! 💋❤️";

export const BIRTHDAY_WISH_SPOKEN =
  "Heyyy Akilesh! Happy Birthday, bujjjukuttyyy! Today is all about you! I hope your day is filled with happiness, laughter, beautiful surprises, and endless love. Keep smiling, keep shining, and never stop chasing your dreams. Someone very special has made this little universe just for you. Have the most magical birthday ever! Mwahhh!";

export type WishSequenceState = "idle" | "loading" | "speaking" | "celebrating";

interface VoiceWishSectionProps {
  sequenceState: WishSequenceState;
  voiceTone: "Kore" | "Zephyr";
  onVoiceToneChange: (tone: "Kore" | "Zephyr") => void;
  customVoiceName: string | null;
  onUploadCustomVoice: (file: File) => void;
  onClearCustomVoice: () => void;
  onStartWishSequence: () => void;
  onStopWish: () => void;
  voiceSourceLabel: string;
  voiceError: string | null;
  activeWordHint: number;
}

export function VoiceWishSection({
  sequenceState,
  voiceTone,
  onVoiceToneChange,
  customVoiceName,
  onUploadCustomVoice,
  onClearCustomVoice,
  onStartWishSequence,
  onStopWish,
  voiceSourceLabel,
  voiceError,
  activeWordHint,
}: VoiceWishSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const isSpeaking = sequenceState === "speaking";
  const isLoading = sequenceState === "loading";
  const isCelebrating = sequenceState === "celebrating";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadCustomVoice(file);
    }
    e.target.value = "";
  };

  return (
    <section
      id="wish"
      aria-labelledby="wish-heading"
      className="relative z-20 mx-auto max-w-6xl px-6 py-20 lg:py-28"
    >
      <div className="midnight-panel-warm overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Cute Glowing Animated Girl Avatar */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative flex h-64 w-64 items-center justify-center sm:h-76 sm:w-76">
              {/* Soft lavender & rose ambient halo */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 rounded-full transition-all duration-700 ${
                  isSpeaking
                    ? "scale-110 bg-[radial-gradient(circle,rgba(244,169,199,0.42)_0%,rgba(167,139,250,0.28)_45%,transparent_72%)]"
                    : "scale-100 bg-[radial-gradient(circle,rgba(244,169,199,0.24)_0%,rgba(167,139,250,0.16)_48%,transparent_72%)]"
                }`}
              />

              {/* Animated speaking pulse rings */}
              {isSpeaking && (
                <>
                  <div
                    aria-hidden="true"
                    className="speaking-ring pointer-events-none absolute inset-3 rounded-full border border-[#F4A9C7]/60"
                  />
                  <div
                    aria-hidden="true"
                    className="speaking-ring-delayed pointer-events-none absolute inset-3 rounded-full border border-[#C4B5FD]/55"
                  />
                </>
              )}

              {/* Delicate floating hearts around avatar while speaking or celebrating */}
              {(isSpeaking || isCelebrating) && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
                  <Heart
                    className="heart-rise absolute -left-2 bottom-16 h-5 w-5 fill-[#F4A9C7] text-[#F4A9C7]"
                    style={{ animationDelay: "0s" }}
                  />
                  <Heart
                    className="heart-rise absolute -right-1 bottom-24 h-4 w-4 fill-[#C4B5FD] text-[#C4B5FD]"
                    style={{ animationDelay: "1.1s" }}
                  />
                  <Heart
                    className="heart-rise absolute left-10 -top-1 h-4 w-4 fill-[#FDE2E9] text-[#FDE2E9]"
                    style={{ animationDelay: "2.1s" }}
                  />
                </div>
              )}

              {/* Avatar circular frame */}
              <div
                className={`avatar-float relative h-56 w-56 overflow-hidden rounded-full border-2 transition-all duration-500 sm:h-64 sm:w-64 ${
                  isSpeaking
                    ? "border-[#F4A9C7] shadow-[0_0_52px_rgba(244,169,199,0.5)]"
                    : "border-[#E9D5FF]/45 shadow-[0_0_38px_rgba(167,139,250,0.28)]"
                }`}
              >
                {!imgFailed ? (
                  <img
                    src={AVATAR_IMAGE}
                    alt="Cute glowing illustrated girl holding a warm pink heart lantern under a starry midnight sky"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B204A] via-[#1B224B] to-[#3B1E3E] text-center">
                    <Heart className="mb-2 h-12 w-12 fill-[#F4A9C7]/80 text-[#F4A9C7]" />
                    <span className="font-display text-lg text-[#F7F3E9]">Birthday Wish</span>
                  </div>
                )}
              </div>
            </div>

            {/* Subtle unboxed speaking indicator & audio bars */}
            <div className="mt-4 flex h-8 items-center justify-center gap-2 text-sm text-[#CBC5DC]">
              {isSpeaking ? (
                <>
                  <span className="flex items-end gap-0.5" aria-hidden="true">
                    {[0.45, 0.9, 0.65, 1, 0.55].map((h, idx) => (
                      <span
                        key={idx}
                        className="w-1 rounded-full bg-gradient-to-t from-[#C4B5FD] to-[#F4A9C7] transition-all duration-150"
                        style={{
                          height: `${8 + Math.round(((Math.sin(activeWordHint * 1.3 + idx * 1.1) + 1) / 2) * 14 * h)}px`,
                        }}
                      />
                    ))}
                  </span>
                  <span className="text-[#FDE2E9]">Speaking to Akilesh…</span>
                </>
              ) : isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#F4A9C7]" />
                  <span>Preparing your sweet birthday voice…</span>
                </>
              ) : isCelebrating ? (
                <span className="font-display text-base text-[#F4A9C7]">
                  Happy Birthday, My Bujjjukutty! ❤️
                </span>
              ) : (
                <span className="text-xs tracking-wide text-[#9B95B3]">
                  Tap the glowing button to hear your birthday wish
                </span>
              )}
            </div>
          </div>

          {/* Right: Greeting, Wish Text, Primary CTA & Custom Upload */}
          <div className="flex flex-col lg:col-span-7">
            <p className="text-xs font-medium tracking-wide text-[#F4A9C7]">
              Optional · Cute Voice Message
            </p>
            <h2
              id="wish-heading"
              className="mt-3 text-balance text-3xl font-semibold leading-tight text-[#F7F3E9] sm:text-4xl"
            >
              Heyyy Akilesh! Do you know what today is? It&apos;s YOUR special day!
            </h2>

            {/* Wish message block */}
            <div
              className={`mt-6 rounded-2xl border p-5 transition-colors duration-300 sm:p-6 ${
                isSpeaking
                  ? "border-[#F4A9C7]/45 bg-[#1B1F43]/75"
                  : "border-[#E2DAFF]/12 bg-[#0E142E]/65"
              }`}
            >
              <p className="text-base leading-relaxed text-[#EBE6F5] sm:text-[17px]">
                “{BIRTHDAY_WISH_DISPLAY}”
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A59EBD]">
                <span>Voice: {voiceSourceLabel}</span>
                <span aria-hidden="true">·</span>
                <span>Music pauses automatically while speaking</span>
              </div>
            </div>

            {voiceError && (
              <p className="mt-3 text-xs text-[#FBD38D]" role="status">
                {voiceError}
              </p>
            )}

            {/* Primary Sequence Controls */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={onStopWish}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#F4A9C7]/50 bg-[#2A1D42] px-7 py-3 text-sm font-semibold text-[#FFF0F6] transition-colors hover:bg-[#3A275A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4A9C7] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Square className="h-4 w-4 fill-current" />
                  Stop Voice Wish
                </button>
              ) : isCelebrating ? (
                <button
                  type="button"
                  onClick={onStartWishSequence}
                  className="cta-glow inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-7 py-3 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Replay Your Birthday Wish
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onStartWishSequence}
                  disabled={isLoading}
                  className="cta-glow inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full px-7 py-3 text-sm font-semibold disabled:cursor-wait disabled:opacity-80 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  Someone has a special wish for you 💌
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#E2DAFF]/22 bg-[#141B3A]/70 px-5 py-3 text-sm font-medium text-[#E5E0F2] transition-colors hover:border-[#F4A9C7]/45 hover:bg-[#1E2650] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="h-4 w-4 text-[#C4B5FD]" />
                {customVoiceName ? "Change Recording" : "Upload Your Voice"}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload custom birthday voice recording"
              />
            </div>

            {/* Celebration Banner Message */}
            {isCelebrating && (
              <div className="animate-fade-up mt-6 rounded-2xl border border-[#F4A9C7]/35 bg-gradient-to-r from-[#F4A9C7]/14 via-[#C4B5FD]/14 to-transparent px-5 py-4">
                <p className="font-display text-xl font-semibold text-[#FFF4F8] sm:text-2xl">
                  Happy Birthday, My Bujjjukutty! ❤️
                </p>
                <p className="mt-1 text-sm text-[#D7D0E8]">
                  Now enjoy your birthday song playing softly under the stars below.
                </p>
              </div>
            )}

            {/* Subtle Voice Tone Switcher & Uploaded File Info */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DAFF]/10 pt-5">
              {customVoiceName ? (
                <div className="flex items-center gap-2.5 text-sm text-[#E5E0F2]">
                  <Mic className="h-4 w-4 text-[#F4A9C7]" />
                  <span className="max-w-[260px] truncate">{customVoiceName}</span>
                  <button
                    type="button"
                    onClick={onClearCustomVoice}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#A59EBD] transition-colors hover:bg-[#F4A9C7]/15 hover:text-[#FFF0F6] cursor-pointer"
                    aria-label="Remove uploaded voice recording"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#9B95B3]">Voice style:</span>
                  <div className="inline-flex rounded-lg border border-[#E2DAFF]/14 bg-[#0D132B]/80 p-1">
                    <button
                      type="button"
                      onClick={() => onVoiceToneChange("Kore")}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        voiceTone === "Kore"
                          ? "bg-[#F4A9C7]/20 text-[#FFE8F2]"
                          : "text-[#A59EBD] hover:text-[#F5F2F8]"
                      }`}
                    >
                      Sweet &amp; Warm
                    </button>
                    <button
                      type="button"
                      onClick={() => onVoiceToneChange("Zephyr")}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        voiceTone === "Zephyr"
                          ? "bg-[#C4B5FD]/22 text-[#F3EDFF]"
                          : "text-[#A59EBD] hover:text-[#F5F2F8]"
                      }`}
                    >
                      Bright &amp; Playful
                    </button>
                  </div>
                </div>
              )}

              <span className="text-xs text-[#9B95B3]">
                {customVoiceName ? "Using your uploaded audio" : "Natural female voice with browser fallback"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
