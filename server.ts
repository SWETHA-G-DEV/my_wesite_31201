import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

// Dedicated v1beta client for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const DEFAULT_WISH_SCRIPT =
  "Heyyy Akilesh! Happy Birthday, bujjjukuttyyy! Today is all about you! I hope your day is filled with happiness, laughter, beautiful surprises, and endless love. Keep smiling, keep shining, and never stop chasing your dreams. Someone very special has made this little universe just for you. Have the most magical birthday ever! Mwahhh!";

// In-memory cache so replays are instant and don't regenerate identical audio
const ttsCache = new Map<string, { data: string; mimeType: string }>();

const ALLOWED_VOICES = new Set(["Kore", "Zephyr", "Puck", "Charon", "Fenrir"]);

function sanitizeText(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 900);
}

async function synthesizeSpeech(
  text: string,
  voiceName: string,
  style: string
): Promise<{ data: string; mimeType: string }> {
  // Primary: expressive gemini-3.8-flash-tts with warm affectionate delivery
  try {
    const interaction = await audioAi.interactions.create({
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "text",
          text: `Wish: ${text}`,
          annotations: [
            {
              type: "speech_metadata",
              speaker: "Wish",
              style,
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: {
          speakers: [
            {
              speaker: "Wish",
              voice: voiceName,
            },
          ],
        },
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (audio?.data) {
      return {
        data: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      };
    }
  } catch (primaryErr) {
    console.warn("Primary TTS (gemini-3.8-flash-tts) failed, trying lite TTS:", primaryErr);
  }

  // Secondary: gemini-3.8-flash-lite-tts
  const fallbackInteraction = await audioAi.interactions.create({
    model: "gemini-3.8-flash-lite-tts",
    input: [
      {
        type: "text",
        text,
        annotations: [
          {
            type: "speech_metadata",
            style,
          },
        ],
      },
    ],
    response_format: { type: "audio" },
    generation_config: {
      speech_config: [
        {
          language: "en-US",
          voice: voiceName,
        },
      ],
    },
    store: false,
  });

  const fallbackAudio = fallbackInteraction.output_audio;
  if (!fallbackAudio?.data) {
    throw new Error("No audio data returned by TTS service.");
  }

  return {
    data: fallbackAudio.data,
    mimeType: fallbackAudio.mime_type || "audio/wav",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/tts", async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: "Voice synthesis is not configured on the server. Using browser voice fallback.",
        fallback: true,
      });
      return;
    }

    const requestedText = sanitizeText(req.body?.text) || DEFAULT_WISH_SCRIPT;
    const requestedVoice =
      typeof req.body?.voice === "string" && ALLOWED_VOICES.has(req.body.voice)
        ? req.body.voice
        : "Kore";

    const style =
      requestedVoice === "Zephyr"
        ? "Sweet, cheerful, bubbly young woman wishing her boyfriend a happy birthday with bright affectionate warmth, gentle laughter in her smile, soft playful pacing, tender loving ending."
        : "Soft, sweet, warm, deeply affectionate young woman speaking tenderly to her beloved boyfriend on his birthday, playful gentle smile, cheerful natural pacing, loving heartfelt kiss sound at the end.";

    const cacheKey = `${requestedVoice}::${requestedText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached.data,
        mimeType: cached.mimeType,
        voice: requestedVoice,
        cached: true,
      });
      return;
    }

    try {
      const result = await synthesizeSpeech(requestedText, requestedVoice, style);
      if (ttsCache.size < 20) {
        ttsCache.set(cacheKey, result);
      }
      res.json({
        audioBase64: result.data,
        mimeType: result.mimeType,
        voice: requestedVoice,
        cached: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to synthesize voice wish.";
      console.error("TTS route error:", message);
      res.status(502).json({
        error: "Could not generate the natural voice right now. Falling back to browser voice.",
        fallback: true,
      });
    }
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasTtsKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use("*", (_req, res) => {
        res.sendFile(path.resolve(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Birthday surprise server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
