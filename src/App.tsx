import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Pause, Play } from "lucide-react";
import { StarfieldCanvas } from "./components/StarfieldCanvas";
import { WelcomeEnvelopeSection } from "./components/WelcomeEnvelopeSection";
import { HeartLetterSection } from "./components/HeartLetterSection";
import { MemoriesGallerySection } from "./components/MemoriesGallerySection";
import { FiveGiftsSection } from "./components/FiveGiftsSection";
import { StoryTimelineSection } from "./components/StoryTimelineSection";
import { BirthdayCake } from "./components/BirthdayCake";
import {
  BIRTHDAY_WISH_SPOKEN,
  VoiceWishSection,
  type WishSequenceState,
} from "./components/VoiceWishSection";
import { MusicPlayer } from "./components/MusicPlayer";
import {
  BUILTIN_TRACKS,
  birthdayAudio,
  pickBestFemaleVoice,
  type TrackItem,
} from "./utils/birthdayAudio";

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

const MY_SONG: TrackItem = {
  id: "my-song",
  title: "Our Song",
  artist: "For Akilesh",
  subtitle: "Your personal romantic soundtrack",
  kind: "upload",
  objectUrl: "/song.mp3",
};

export default function App() {
  // Welcome reveal state
  const [surpriseOpened, setSurpriseOpened] = useState(false);
  const [letterOpenSignal, setLetterOpenSignal] = useState(0);

  // Voice & Sequence state
  const [sequenceState, setSequenceState] = useState<WishSequenceState>("idle");
  const [voiceTone, setVoiceTone] = useState<"Kore" | "Zephyr">("Kore");
  const [customVoiceUrl, setCustomVoiceUrl] = useState<string | null>(null);
  const [customVoiceName, setCustomVoiceName] = useState<string | null>(null);
  const [voiceSourceLabel, setVoiceSourceLabel] = useState<string>("Sweet AI Girl Voice");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [activeWordHint, setActiveWordHint] = useState(0);

  // Celebration & visual FX state
  const [celebrationBurst, setCelebrationBurst] = useState(0);

  // Music Player state
  const [tracks, setTracks] = useState<TrackItem[]>([MY_SONG, ...BUILTIN_TRACKS]);
  const [activeTrackId, setActiveTrackId] = useState<string>("my-song");
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.68);
  const [musicProgress, setMusicProgress] = useState(0);
  const [pausedForVoice, setPausedForVoice] = useState(false);

  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const ttsBlobCacheRef = useRef<Record<string, string>>({});
  const runIdRef = useRef(0);
  const meterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    birthdayAudio.setOnProgress((p) => setMusicProgress(p));
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }

    return () => {
      birthdayAudio.stop();
      birthdayAudio.setOnProgress(null);
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
        voiceAudioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (meterTimerRef.current) window.clearInterval(meterTimerRef.current);
      Object.values(ttsBlobCacheRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const stopMeter = useCallback(() => {
    if (meterTimerRef.current !== null) {
      window.clearInterval(meterTimerRef.current);
      meterTimerRef.current = null;
    }
  }, []);

  const startMeter = useCallback(() => {
    stopMeter();
    meterTimerRef.current = window.setInterval(() => {
      setActiveWordHint((n) => n + 1);
    }, 160);
  }, [stopMeter]);

  const stopVoicePlayback = useCallback(() => {
    runIdRef.current += 1;
    stopMeter();
    if (voiceAudioRef.current) {
      voiceAudioRef.current.onended = null;
      voiceAudioRef.current.onerror = null;
      voiceAudioRef.current.pause();
      voiceAudioRef.current.currentTime = 0;
      voiceAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [stopMeter]);

  const playMusicTrack = useCallback(
    async (trackId: string) => {
      const target = tracks.find((t) => t.id === trackId) || BUILTIN_TRACKS[0];
      setActiveTrackId(target.id);
      setPausedForVoice(false);
      setMusicProgress(0);
      birthdayAudio.setVolume(volume);
      birthdayAudio.setMuted(isMuted);

      try {
        if (target.kind === "upload" && target.objectUrl) {
          await birthdayAudio.playUpload(target.objectUrl);
        } else {
          birthdayAudio.playBuiltin(target.builtinId || "romantic-lullaby");
        }
        setIsPlayingMusic(true);
      } catch {
        setIsPlayingMusic(false);
      }
    },
    [isMuted, tracks, volume]
  );

  const finishWishAndCelebrate = useCallback(
    (expectedRunId: number) => {
      if (runIdRef.current !== expectedRunId) return;
      stopMeter();
      setSequenceState("celebrating");
      setPausedForVoice(false);
      setCelebrationBurst((c) => c + 1);

      // Start the cheerful birthday song right after the voice finishes
      void playMusicTrack("birthday-song");
    },
    [playMusicTrack, stopMeter]
  );

  const speakWithBrowserFallback = useCallback(
    (expectedRunId: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setVoiceError("Your browser does not support built-in voice playback. Please upload a voice recording above.");
        setSequenceState("idle");
        setPausedForVoice(false);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(BIRTHDAY_WISH_SPOKEN);
      const bestFemale = pickBestFemaleVoice();
      if (bestFemale) {
        utterance.voice = bestFemale;
        setVoiceSourceLabel(`Browser Voice (${bestFemale.name})`);
      } else {
        setVoiceSourceLabel("Browser Voice Fallback");
      }
      utterance.rate = 0.96;
      utterance.pitch = 1.12;
      utterance.volume = isMuted ? 0 : Math.max(0.7, volume);

      utterance.onstart = () => {
        if (runIdRef.current !== expectedRunId) return;
        setSequenceState("speaking");
        startMeter();
      };
      utterance.onend = () => finishWishAndCelebrate(expectedRunId);
      utterance.onerror = () => {
        if (runIdRef.current !== expectedRunId) return;
        stopMeter();
        setSequenceState("idle");
        setPausedForVoice(false);
      };

      setSequenceState("speaking");
      startMeter();
      window.speechSynthesis.speak(utterance);
    },
    [finishWishAndCelebrate, isMuted, startMeter, stopMeter, volume]
  );

  const playAudioUrlForWish = useCallback(
    (url: string, label: string, expectedRunId: number): Promise<void> => {
      return new Promise((resolve, reject) => {
        const audio = new Audio(url);
        audio.volume = isMuted ? 0 : Math.max(0.78, volume);
        voiceAudioRef.current = audio;

        audio.onplay = () => {
          if (runIdRef.current !== expectedRunId) {
            audio.pause();
            return;
          }
          setVoiceSourceLabel(label);
          setSequenceState("speaking");
          startMeter();
        };

        audio.onended = () => {
          finishWishAndCelebrate(expectedRunId);
          resolve();
        };

        audio.onerror = () => {
          reject(new Error("Audio element failed to play."));
        };

        audio.play().catch(reject);
      });
    },
    [finishWishAndCelebrate, isMuted, startMeter, volume]
  );

  const startWishSequence = useCallback(async () => {
    const wasPlayingMusic = isPlayingMusic;
    birthdayAudio.stop();
    setIsPlayingMusic(false);
    setPausedForVoice(wasPlayingMusic);

    stopVoicePlayback();
    const myRunId = runIdRef.current;
    setVoiceError(null);

    if (customVoiceUrl) {
      try {
        setSequenceState("loading");
        await playAudioUrlForWish(customVoiceUrl, "Your Uploaded Recording", myRunId);
        return;
      } catch {
        setVoiceError("Could not play your uploaded audio file. Playing natural female voice instead.");
      }
    }

    const cachedUrl = ttsBlobCacheRef.current[voiceTone];
    if (cachedUrl) {
      try {
        setSequenceState("loading");
        const label = voiceTone === "Kore" ? "Sweet & Warm Voice" : "Bright & Playful Voice";
        await playAudioUrlForWish(cachedUrl, label, myRunId);
        return;
      } catch {
        // fall through to browser fallback
      }
    }

    setSequenceState("loading");
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: BIRTHDAY_WISH_SPOKEN,
          voice: voiceTone,
        }),
      });

      if (runIdRef.current !== myRunId) return;
      if (!res.ok) throw new Error("Server TTS unavailable");

      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };
      if (!data.audioBase64) throw new Error("Empty TTS response");

      const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || "audio/wav");
      ttsBlobCacheRef.current[voiceTone] = blobUrl;

      const label = voiceTone === "Kore" ? "Sweet & Warm Voice" : "Bright & Playful Voice";
      await playAudioUrlForWish(blobUrl, label, myRunId);
    } catch {
      if (runIdRef.current !== myRunId) return;
      setVoiceError("Using your browser's built-in female voice as a gentle fallback.");
      speakWithBrowserFallback(myRunId);
    }
  }, [
    customVoiceUrl,
    isPlayingMusic,
    playAudioUrlForWish,
    speakWithBrowserFallback,
    stopVoicePlayback,
    voiceTone,
  ]);

  const handleStopWish = useCallback(() => {
    stopVoicePlayback();
    setSequenceState("idle");
    setPausedForVoice(false);
  }, [stopVoicePlayback]);

  const handleUploadCustomVoice = useCallback(
    (file: File) => {
      if (customVoiceUrl) URL.revokeObjectURL(customVoiceUrl);
      const url = URL.createObjectURL(file);
      setCustomVoiceUrl(url);
      setCustomVoiceName(file.name);
      setVoiceSourceLabel("Your Uploaded Recording");
      setVoiceError(null);
    },
    [customVoiceUrl]
  );

  const handleClearCustomVoice = useCallback(() => {
    if (customVoiceUrl) URL.revokeObjectURL(customVoiceUrl);
    setCustomVoiceUrl(null);
    setCustomVoiceName(null);
    setVoiceSourceLabel(
      voiceTone === "Kore" ? "Sweet & Warm Voice" : "Bright & Playful Voice"
    );
  }, [customVoiceUrl, voiceTone]);

  const handleUploadMusic = useCallback(
    (file: File) => {
      const objectUrl = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^.]+$/, "");
      const newTrack: TrackItem = {
        id: `upload-${Date.now()}`,
        title: cleanName || "Custom Birthday Song",
        artist: "Uploaded Audio",
        subtitle: "Your personal romantic soundtrack",
        kind: "upload",
        objectUrl,
      };
      setTracks((prev) => [...prev, newTrack]);
      setActiveTrackId(newTrack.id);

      if (sequenceState === "speaking") {
        setPausedForVoice(true);
        return;
      }
      void playMusicTrack(newTrack.id);
    },
    [playMusicTrack, sequenceState]
  );

  const handleTogglePlayMusic = useCallback(() => {
    if (isPlayingMusic) {
      birthdayAudio.stop();
      setIsPlayingMusic(false);
      return;
    }

    if (sequenceState === "speaking" || sequenceState === "loading") {
      stopVoicePlayback();
      setSequenceState("idle");
    }
    void playMusicTrack(activeTrackId);
  }, [activeTrackId, isPlayingMusic, playMusicTrack, sequenceState, stopVoicePlayback]);

  const handleSelectTrack = useCallback(
    (trackId: string) => {
      if (sequenceState === "speaking" || sequenceState === "loading") {
        stopVoicePlayback();
        setSequenceState("idle");
      }
      void playMusicTrack(trackId);
    },
    [playMusicTrack, sequenceState, stopVoicePlayback]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      birthdayAudio.setMuted(next);
      if (voiceAudioRef.current) voiceAudioRef.current.muted = next;
      return next;
    });
  }, []);

  const handleVolumeChange = useCallback((val: number) => {
    setVolume(val);
    birthdayAudio.setVolume(val);
    if (val > 0) {
      setIsMuted(false);
      birthdayAudio.setMuted(false);
    }
    if (voiceAudioRef.current) {
      voiceAudioRef.current.volume = val;
      voiceAudioRef.current.muted = val === 0;
    }
  }, []);

  const triggerCelebration = useCallback(() => {
    setCelebrationBurst((c) => c + 1);
  }, []);

  const handleOpenWelcomeSurprise = useCallback(() => {
    setSurpriseOpened(true);
    setCelebrationBurst((c) => c + 1);
    setLetterOpenSignal((n) => n + 1);

    window.setTimeout(() => {
      document.getElementById("letter")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 240);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip text-[#F6F2FA]">
      {/* Fixed Animated Midnight Stars, Shooting Stars, Floating Hearts & Confetti */}
      <StarfieldCanvas
        celebrationBurst={celebrationBurst}
        ambientBoost={sequenceState === "celebrating" || isPlayingMusic || surpriseOpened}
      />

      {/* Ambient Moon Glow */}
      <div
        aria-hidden="true"
        className="moon-glow pointer-events-none fixed right-[-90px] top-[-60px] z-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(248,243,234,0.1)_0%,rgba(196,181,253,0.1)_40%,transparent_72%)]"
      />

      {/* Clean 3-Zone Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2DAFF]/10 bg-[#040712]/78 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#welcome"
            className="font-display text-lg font-semibold tracking-tight text-[#F8F3EA] whitespace-nowrap shrink-0"
          >
            For Akilesh
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-[#CBC5DC] md:flex"
          >
            <a href="#letter" className="transition-colors hover:text-[#F4A9C7] whitespace-nowrap shrink-0">
              Letter
            </a>
            <a href="#memories" className="transition-colors hover:text-[#F4A9C7] whitespace-nowrap shrink-0">
              Memories
            </a>
            <a href="#gifts" className="transition-colors hover:text-[#F4A9C7] whitespace-nowrap shrink-0">
              Gifts
            </a>
            <a href="#timeline" className="transition-colors hover:text-[#F4A9C7] whitespace-nowrap shrink-0">
              Timeline
            </a>
            <a href="#cake" className="transition-colors hover:text-[#F4A9C7] whitespace-nowrap shrink-0">
              Wish
            </a>
          </nav>

          <button
            type="button"
            onClick={handleTogglePlayMusic}
            className="cta-glow inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlayingMusic ? (
              <>
                <Pause className="h-3.5 w-3.5 fill-current" />
                Pause Music
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Play Music
              </>
            )}
          </button>
        </div>
      </header>

      <main className="relative z-20">
        {/* SECTION 1 – Welcome Surprise */}
        <WelcomeEnvelopeSection
          isOpened={surpriseOpened}
          onOpenSurprise={handleOpenWelcomeSurprise}
        />

        {/* SECTION 2 – Multi-Page Love Letter Book */}
        <HeartLetterSection
          autoOpenSignal={letterOpenSignal}
          onLetterOpened={triggerCelebration}
          onFinishReading={() => {
            triggerCelebration();
            document.getElementById("memories")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        />

        {/* SECTION 3 – Single-Photo Memory Book */}
        <MemoriesGallerySection
          onFinalSurpriseClick={() => {
            triggerCelebration();
            document.getElementById("cake")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        />

        {/* SECTION 4 – Five Little Gifts for You */}
        <FiveGiftsSection onGiftOpened={triggerCelebration} />

        {/* SECTION 5 – Our Little Timeline (Editable) */}
        <StoryTimelineSection />

        {/* SECTION 6 – The Final Birthday Surprise (Moon + Cake + Final Message) */}
        <BirthdayCake onCelebrate={triggerCelebration} />

        {/* Optional Cute Animated Voice Message */}
        <VoiceWishSection
          sequenceState={sequenceState}
          voiceTone={voiceTone}
          onVoiceToneChange={(tone) => {
            setVoiceTone(tone);
            if (!customVoiceName) {
              setVoiceSourceLabel(
                tone === "Kore" ? "Sweet & Warm Voice" : "Bright & Playful Voice"
              );
            }
          }}
          customVoiceName={customVoiceName}
          onUploadCustomVoice={handleUploadCustomVoice}
          onClearCustomVoice={handleClearCustomVoice}
          onStartWishSequence={() => void startWishSequence()}
          onStopWish={handleStopWish}
          voiceSourceLabel={voiceSourceLabel}
          voiceError={voiceError}
          activeWordHint={activeWordHint}
        />

        {/* Optional Romantic Background Music Player */}
        <MusicPlayer
          tracks={tracks}
          activeTrackId={activeTrackId}
          isPlaying={isPlayingMusic}
          isMuted={isMuted}
          volume={volume}
          progress={musicProgress}
          pausedForVoice={pausedForVoice}
          onSelectTrack={handleSelectTrack}
          onTogglePlay={handleTogglePlayMusic}
          onToggleMute={handleToggleMute}
          onVolumeChange={handleVolumeChange}
          onUploadMusic={handleUploadMusic}
        />
      </main>

      {/* Quiet Romantic Footer */}
      <footer className="relative z-20 mt-8 border-t border-[#E2DAFF]/10 bg-[#040712]/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2 text-sm text-[#CBC5DC]">
            <Heart className="h-4 w-4 fill-[#F4A9C7] text-[#F4A9C7]" />
            <span>A little universe made just for Akilesh (Bujjjukutty)</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-[#9B95B3]">
            <a href="#letter" className="transition-colors hover:text-[#F4A9C7]">
              Letter
            </a>
            <a href="#memories" className="transition-colors hover:text-[#F4A9C7]">
              Memories
            </a>
            <a href="#gifts" className="transition-colors hover:text-[#F4A9C7]">
              Gifts
            </a>
            <a href="#timeline" className="transition-colors hover:text-[#F4A9C7]">
              Timeline
            </a>
            <a href="#cake" className="transition-colors hover:text-[#F4A9C7]">
              Final Surprise
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

