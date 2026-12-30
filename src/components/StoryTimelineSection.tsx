import { useState } from "react";
import { Check, Edit3, Plus, Star, Trash2 } from "lucide-react";

const STORAGE_KEY = "akilesh_birthday_timeline_v2";

export interface TimelineEntry {
  id: string;
  dateLabel: string;
  title: string;
  story: string;
}

const STARTER_TIMELINE: TimelineEntry[] = [
  {
    id: "t1",
    dateLabel: "First Meeting",
    title: "Our First Meeting ❤️",
    story: "The very first day I saw you, I fell for you at first sight. You looked so beautiful to me, and that moment became a memory I'll cherish forever. No matter how many days pass, I'll never forget the day I first saw you.",
  },
  {
    id: "t2",
    dateLabel: "Our Moments Together",
    title: "Every Moment With You ✨",
    story: "Every single day I spend with you is special to me. The time we spend together, our little conversations, and all those beautiful moments will always stay close to my heart. Those are memories I never want to forget.",
  },
  {
    id: "t3",
    dateLabel: "Birthday Wishes",
    title: "Always Shine Like a Star 🌟",
    story: "On your special day, I wish you endless happiness and love. No matter what life brings, I always want you to shine like a star. Keep smiling, keep shining, and never stop being the beautiful person you are. You deserve all the happiness in this universe, Akilesh. ❤️",
  },
];

export function StoryTimelineSection() {
  const [entries, setEntries] = useState<TimelineEntry[]>(() => {
    if (typeof window === "undefined") return STARTER_TIMELINE;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TimelineEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return STARTER_TIMELINE;
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftDate, setDraftDate] = useState("");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftStory, setDraftStory] = useState("");

  const persist = (next: TimelineEntry[]) => {
    setEntries(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const startEdit = (entry: TimelineEntry) => {
    setEditingId(entry.id);
    setDraftDate(entry.dateLabel);
    setDraftTitle(entry.title);
    setDraftStory(entry.story);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const next = entries.map((item) =>
      item.id === editingId
        ? {
            ...item,
            dateLabel: draftDate.trim() || "Special date",
            title: draftTitle.trim() || "Our moment",
            story: draftStory.trim() || "Write your memory here.",
          }
        : item
    );
    persist(next);
    setEditingId(null);
  };

  const addEntry = () => {
    const newItem: TimelineEntry = {
      id: `t-${Date.now()}`,
      dateLabel: "Add date",
      title: "New special moment",
      story: "Write the story behind this memory.",
    };
    persist([...entries, newItem]);
    startEdit(newItem);
  };

  const deleteEntry = (id: string) => {
    if (entries.length <= 1) return;
    persist(entries.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="relative z-20 mx-auto max-w-5xl px-6 py-20 lg:py-28"
    >
      <div className="mb-14 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#C4B5FD]">
            Section 05 · Our Little Timeline
          </p>
          <h2
            id="timeline-heading"
            className="mt-2 text-balance font-display text-3xl font-semibold text-[#F8F3EA] sm:text-4xl"
          >
            Our Story, Written in the Stars.
          </h2>
          <p className="mt-3 max-w-xl text-sm text-[#CBC5DC] sm:text-base">
            The moments I hold closest to my heart.
          </p>
        </div>

        <button
          type="button"
          onClick={addEntry}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#E2DAFF]/24 bg-[#141A39]/75 px-5 py-2 text-sm font-medium text-[#EFEBF7] transition-colors hover:border-[#F4A9C7]/50 hover:bg-[#1E254D] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#F4A9C7]" />
          Add Moment
        </button>
      </div>

      {/* Vertical Constellation Timeline */}
      <div className="relative space-y-8 pl-8 sm:pl-12">
        {/* Glowing vertical star-thread */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-3 top-2 w-px bg-gradient-to-b from-[#F4A9C7]/70 via-[#C4B5FD]/55 to-transparent sm:left-4"
        />

        {entries.map((entry) => {
          const isEditing = editingId === entry.id;
          return (
            <div key={entry.id} className="relative">
              {/* Glowing Star Node */}
              <div
                aria-hidden="true"
                className="absolute -left-[26px] top-6 flex h-5 w-5 items-center justify-center rounded-full border border-[#F4A9C7]/70 bg-[#0B1026] shadow-[0_0_16px_rgba(244,169,199,0.55)] sm:-left-[39px]"
              >
                <Star className="h-2.5 w-2.5 fill-[#F8E7C8] text-[#F8E7C8]" />
              </div>

              <article className="midnight-panel rounded-2xl p-6 sm:p-7">
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={draftDate}
                        onChange={(e) => setDraftDate(e.target.value)}
                        placeholder="Date (e.g. June 14)"
                        aria-label="Timeline entry date"
                        className="rounded-xl border border-[#E2DAFF]/20 bg-[#090E22]/85 px-4 py-2.5 text-sm text-[#F8F3EA] focus:border-[#F4A9C7] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        placeholder="Moment title"
                        aria-label="Timeline entry title"
                        className="rounded-xl border border-[#E2DAFF]/20 bg-[#090E22]/85 px-4 py-2.5 text-sm text-[#F8F3EA] focus:border-[#F4A9C7] focus:outline-none"
                      />
                    </div>
                    <textarea
                      value={draftStory}
                      onChange={(e) => setDraftStory(e.target.value)}
                      rows={3}
                      placeholder="Write your real memory here…"
                      aria-label="Timeline entry story"
                      className="w-full rounded-xl border border-[#E2DAFF]/20 bg-[#090E22]/85 px-4 py-3 text-sm text-[#F8F3EA] focus:border-[#F4A9C7] focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-[#E2DAFF]/20 px-4 py-1.5 text-xs text-[#CBC5DC] hover:text-[#F8F3EA] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="cta-glow inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Save Moment
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium tracking-wide text-[#E9B4A7]">
                        {entry.dateLabel}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F8F3EA] sm:text-2xl">
                        {entry.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#D7D1E6] sm:text-[15px]">
                        {entry.story}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        aria-label={`Edit ${entry.title}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E2DAFF]/16 px-3 text-xs text-[#CBC5DC] transition-colors hover:border-[#F4A9C7]/45 hover:text-[#F8F3EA] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      {entries.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteEntry(entry.id)}
                          aria-label={`Delete ${entry.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9B95B3] transition-colors hover:bg-[#F4A9C7]/12 hover:text-[#F4A9C7] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}

