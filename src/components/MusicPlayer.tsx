import { useEffect, useRef, useState } from "react";
import { Disc3, Music, Pause, Play, Upload, Volume2, VolumeX } from "lucide-react";
import { birthdayAudio, type TrackItem } from "../utils/birthdayAudio";

const DISC_ART = "/src/assets/images/music_disc_art_1798267358142.jpg";
const BAR_COUNT = 28;

interface MusicPlayerProps {
  tracks: TrackItem[];
  activeTrackId: string;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  progress: number;
  pausedForVoice: boolean;
  onSelectTrack: (trackId: string) => void;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
  onUploadMusic: (file: File) => void;
}

export function MusicPlayer({
  tracks,
  activeTrackId,
  isPlaying,
  isMuted,
  volume,
  progress,
  pausedForVoice,
  onSelectTrack,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onUploadMusic,
}: MusicPlayerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [discImgFailed, setDiscImgFailed] = useState(false);
  const [levels, setLevels] = useState<number[]>(() => new Array(BAR_COUNT).fill(0.08));

  const activeTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];

  // Drive glowing visualizer smoothly from Web Audio AnalyserNode
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      if (isPlaying && !isMuted) {
        const audioLevels = birthdayAudio.getFrequencyLevels(BAR_COUNT);
        setLevels(
          audioLevels.map((lv, i) => {
            // Subtle breathing floor so the music-box shimmer always dances gracefully
            const gentle = 0.08 + 0.06 * Math.sin(now * 0.004 + i * 0.45);
            return Math.max(gentle, lv);
          })
        );
      } else {
        setLevels((prev) => prev.map((v) => v + (0.07 - v) * 0.14));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, isMuted]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadMusic(file);
    }
    e.target.value = "";
  };

  return (
    <section
      id="music"
      aria-labelledby="music-heading"
      className="relative z-20 mx-auto max-w-6xl px-6 py-14 lg:py-20"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#C4B5FD]">
            Optional · Romantic Music Player
          </p>
          <h2
            id="music-heading"
            className="mt-2 text-balance text-3xl font-semibold text-[#F7F3E9] sm:text-4xl"
          >
            Melody Under the Midnight Sky
          </h2>
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 self-start rounded-full border border-[#E2DAFF]/22 bg-[#141B3A]/70 px-5 py-2 text-sm font-medium text-[#E5E0F2] transition-colors hover:border-[#F4A9C7]/45 hover:bg-[#1E2650] sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="h-4 w-4 text-[#F4A9C7]" />
          Upload Your MP3
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mpeg,audio/mp3,audio/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload custom birthday song MP3"
        />
      </div>

      <div className="midnight-panel rounded-3xl p-6 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: Animated Rotating Music Disc */}
          <div className="flex flex-col items-center justify-center lg:col-span-5">
            <div className="relative flex h-60 w-60 items-center justify-center sm:h-68 sm:w-68">
              <div
                aria-hidden="true"
                className={`absolute inset-2 rounded-full transition-all duration-700 ${
                  isPlaying
                    ? "bg-[radial-gradient(circle,rgba(244,169,199,0.34)_0%,rgba(196,181,253,0.22)_50%,transparent_75%)] opacity-100"
                    : "bg-[radial-gradient(circle,rgba(196,181,253,0.14)_0%,transparent_72%)] opacity-70"
                }`}
              />

              {/* Vinyl Disc */}
              <div
                className={`disc-spin relative h-52 w-52 overflow-hidden rounded-full border border-[#E2DAFF]/20 bg-[#0B0D18] shadow-[0_18px_48px_rgba(0,0,0,0.55)] sm:h-60 sm:w-60 ${
                  !isPlaying ? "disc-spin-paused" : ""
                }`}
              >
                {!discImgFailed ? (
                  <img
                    src={DISC_ART}
                    alt="Rotating vinyl record with golden crescent moon and glowing pink heart"
                    referrerPolicy="no-referrer"
                    onError={() => setDiscImgFailed(true)}
                    className="h-full w-full scale-[1.06] object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#191A36] via-[#2B1F4C] to-[#11152A]">
                    <Disc3 className="h-24 w-24 text-[#C4B5FD]/60" />
                  </div>
                )}

                {/* Subtle vinyl center spindle hole */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F7F3E9]/50 bg-[#090E20]"
                />
              </div>
            </div>
          </div>

          {/* Right: Track Info, Visualizer, Controls & Playlist */}
          <div className="flex flex-col lg:col-span-7">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#A59EBD]">
                  {pausedForVoice
                    ? "Paused while your birthday wish plays"
                    : isPlaying
                      ? "Now playing"
                      : "Ready to play"}
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  {activeTrack.artist}
                </p>
                <h3 className="mt-1 truncate font-display text-2xl font-semibold text-[#F7F3E9] sm:text-3xl">
                  {activeTrack.title}
                </h3>
                <p className="mt-1 text-sm text-[#CBC5DC]">{activeTrack.subtitle}</p>
              </div>
            </div>

            {/* Glowing Animated Music Visualizer */}
            <div
              className="mt-6 flex h-20 items-end justify-between gap-1 rounded-2xl border border-[#E2DAFF]/10 bg-[#090E22]/70 px-4 py-3 sm:gap-1.5"
              aria-hidden="true"
            >
              {levels.map((level, idx) => {
                const heightPct = Math.round(Math.min(1, level) * 100);
                return (
                  <div
                    key={idx}
                    className="h-full flex-1 flex items-end"
                  >
                    <div
                      className="w-full rounded-full transition-[height,opacity] duration-100 ease-out"
                      style={{
                        height: `${Math.max(10, heightPct)}%`,
                        background:
                          idx % 3 === 0
                            ? "linear-gradient(180deg, #FDE2E9 0%, #F4A9C7 100%)"
                            : idx % 3 === 1
                              ? "linear-gradient(180deg, #E9D5FF 0%, #A78BFA 100%)"
                              : "linear-gradient(180deg, #F7F3E9 0%, #F4A9C7 100%)",
                        boxShadow:
                          isPlaying && !isMuted
                            ? "0 0 12px rgba(244, 169, 199, 0.35)"
                            : "none",
                        opacity: isPlaying && !isMuted ? 0.92 : 0.4,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Playback Progress Line */}
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#E2DAFF]/12">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F4A9C7] via-[#D8B4FE] to-[#A78BFA] transition-[width] duration-150"
                style={{ width: `${Math.max(0, Math.min(100, progress * 100))}%` }}
              />
            </div>

            {/* Transport Controls: Play/Pause, Mute, Volume */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? "Pause music" : "Play music"}
                  className="cta-glow inline-flex h-12 w-12 items-center justify-center rounded-full cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  )}
                </button>
                <span className="text-sm font-medium text-[#E5E0F2]">
                  {isPlaying ? "Pause Song" : "Play Song"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={isMuted ? "Unmute music" : "Mute music"}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2DAFF]/16 bg-[#131A38] text-[#E5E0F2] transition-colors hover:border-[#F4A9C7]/45 hover:text-[#FFF0F6] cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-4 w-4 text-[#F4A9C7]" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#C4B5FD]" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  aria-label="Music volume"
                  className="midnight-slider w-28 sm:w-36"
                />
                <span className="w-9 text-right text-xs tabular-nums text-[#A59EBD]">
                  {isMuted ? "0%" : `${Math.round(volume * 100)}%`}
                </span>
              </div>
            </div>

            {/* Track Switcher */}
            <div className="mt-7 border-t border-[#E2DAFF]/10 pt-5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {tracks.map((track) => {
                  const selected = track.id === activeTrackId;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onSelectTrack(track.id)}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? "border-[#F4A9C7]/45 bg-[#202247] text-[#FFF4F8]"
                          : "border-[#E2DAFF]/10 bg-[#0D132B]/55 text-[#CBC5DC] hover:border-[#C4B5FD]/35 hover:bg-[#171E3E]"
                      }`}
                    >
                      <Music
                        className={`h-4 w-4 shrink-0 ${
                          selected ? "text-[#F4A9C7]" : "text-[#9B95B3]"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{track.title}</span>
                        <span className="block truncate text-xs text-[#9B95B3]">
                          {track.artist}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
