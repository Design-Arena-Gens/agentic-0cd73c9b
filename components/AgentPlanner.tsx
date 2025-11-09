 "use client";

import { useCallback, useMemo, useState } from "react";
import clsx from "clsx";
import type { AgentInput, GeneratedAgentResponse, Platform } from "@/lib/types";

const PLATFORM_OPTIONS: { id: Platform; label: string; accent: string }[] = [
  { id: "instagram", label: "Instagram", accent: "from-pink-500 to-purple-500" },
  { id: "tiktok", label: "TikTok", accent: "from-gray-900 to-gray-600" },
  { id: "linkedin", label: "LinkedIn", accent: "from-sky-500 to-blue-700" },
  { id: "twitter", label: "Twitter/X", accent: "from-slate-700 to-black" },
  { id: "youtube", label: "YouTube", accent: "from-red-500 to-rose-600" },
  { id: "facebook", label: "Facebook", accent: "from-blue-600 to-blue-900" },
  { id: "pinterest", label: "Pinterest", accent: "from-rose-500 to-red-600" }
];

const CADENCE_OPTIONS: { id: AgentInput["cadencePreference"]; label: string; descriptor: string }[] = [
  { id: "aggressive", label: "Daily Dominance", descriptor: "7 day publishing rhythm, high-velocity" },
  { id: "steady", label: "Pulse Builder", descriptor: "Balanced 3-4 touches per platform" },
  { id: "light", label: "Hero Shots", descriptor: "Fewer, cinematic drops with more polish" }
];

type CampaignDraft = AgentInput["campaignIdeas"][number];

interface PendingState {
  status: "idle" | "loading" | "error";
  message?: string;
}

const DEFAULT_INPUT: AgentInput = {
  brandName: "",
  primaryGoal: "",
  targetAudience: "",
  brandVoice: "",
  platforms: ["instagram", "tiktok", "linkedin"],
  contentPillars: ["Authority", "Education", "Community"],
  cadencePreference: "steady",
  campaignIdeas: [
    {
      title: "Signature Launch",
      description: "Roll out a hero product drop over 10 days with layered storytelling.",
      cta: "Join the VIP waitlist"
    }
  ]
};

export function AgentPlanner() {
  const [form, setForm] = useState<AgentInput>(DEFAULT_INPUT);
  const [campaignDraft, setCampaignDraft] = useState<CampaignDraft>({
    title: "",
    description: "",
    cta: ""
  });
  const [pillarDraft, setPillarDraft] = useState("");
  const [pending, setPending] = useState<PendingState>({ status: "idle" });
  const [response, setResponse] = useState<GeneratedAgentResponse | null>(null);

  const handleTogglePlatform = useCallback((platform: Platform) => {
    setForm((prev) => {
      const exists = prev.platforms.includes(platform);
      const platforms = exists
        ? prev.platforms.filter((item) => item !== platform)
        : [...prev.platforms, platform];
      return { ...prev, platforms };
    });
  }, []);

  const handleAddPillar = useCallback(
    (pillar: string) => {
      const trimmed = pillar.trim();
      if (!trimmed) return;
      setForm((prev) => {
        if (prev.contentPillars.includes(trimmed)) return prev;
        return { ...prev, contentPillars: [...prev.contentPillars, trimmed] };
      });
    },
    [setForm]
  );

  const handleRemovePillar = useCallback((pillar: string) => {
    setForm((prev) => ({
      ...prev,
      contentPillars: prev.contentPillars.filter((item) => item !== pillar)
    }));
  }, []);

  const pillarHint = useMemo(() => {
    if (form.contentPillars.length < 3) return "Add more pillars so the agent can rotate story angles.";
    if (form.contentPillars.length > 6) return "Pare down pillars to keep your narrative focused.";
    return "Perfect mix—watch how the agent weaves them into campaigns.";
  }, [form.contentPillars.length]);

  const cadenceDescriptor = useMemo(() => {
    return CADENCE_OPTIONS.find((option) => option.id === form.cadencePreference)?.descriptor ?? "";
  }, [form.cadencePreference]);

  const handleSubmit = useCallback(async () => {
    setPending({ status: "loading" });
    setResponse(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) {
        const message = (await res.json())?.error ?? "Unable to generate plan.";
        throw new Error(message);
      }
      const data = (await res.json()) as GeneratedAgentResponse;
      setResponse(data);
      setPending({ status: "idle" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went sideways.";
      setPending({ status: "error", message });
    }
  }, [form]);

  const addCampaign = useCallback(() => {
    const trimmed = {
      title: campaignDraft.title.trim(),
      description: campaignDraft.description.trim(),
      cta: campaignDraft.cta.trim()
    };
    if (!trimmed.title || !trimmed.description || !trimmed.cta) return;
    setForm((prev) => ({
      ...prev,
      campaignIdeas: [...prev.campaignIdeas, trimmed]
    }));
    setCampaignDraft({ title: "", description: "", cta: "" });
  }, [campaignDraft]);

  const removeCampaign = useCallback((title: string) => {
    setForm((prev) => ({
      ...prev,
      campaignIdeas: prev.campaignIdeas.filter((campaign) => campaign.title !== title)
    }));
  }, []);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 p-6">
      <section className="grid gap-6 rounded-3xl bg-white p-8 shadow-xl shadow-slate-900/5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <header className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-mono uppercase tracking-[0.3em] text-indigo-400">
                Pulse Agent
              </p>
              <h1 className="text-3xl font-semibold text-slate-900">
                Give your agent the brand brief
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Feed the system with positioning, pillars, and campaigns. The agent will choreograph
                platform plays and content drops.
              </p>
            </div>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
              Ready to deploy
            </span>
          </header>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Brand Name</span>
              <input
                value={form.brandName}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, brandName: event.target.value }))
                }
                placeholder="Nova Labs"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Primary Growth Goal</span>
              <input
                value={form.primaryGoal}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, primaryGoal: event.target.value }))
                }
                placeholder="Generate qualified demo requests"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Target Audience</span>
              <input
                value={form.targetAudience}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, targetAudience: event.target.value }))
                }
                placeholder="Heads of Growth at Series A SaaS"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Brand Voice Snapshot</span>
              <textarea
                value={form.brandVoice}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, brandVoice: event.target.value }))
                }
                rows={3}
                placeholder="Confident, data-backed, punchy with a spark of optimism."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </label>
          </div>

          <div className="space-y-3">
            <span className="text-sm font-medium text-slate-700">Primary Platforms</span>
            <div className="flex flex-wrap gap-3">
              {PLATFORM_OPTIONS.map((platform) => {
                const active = form.platforms.includes(platform.id);
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => handleTogglePlatform(platform.id)}
                    className={clsx(
                      "group relative overflow-hidden rounded-2xl border px-4 py-3 text-sm font-medium transition",
                      active
                        ? "border-indigo-600 bg-gradient-to-br text-white shadow-lg shadow-indigo-500/20"
                        : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50"
                    )}
                  >
                    <span
                      aria-hidden
                      className={clsx(
                        "pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-20",
                        `bg-gradient-to-br ${platform.accent}`
                      )}
                    />
                    <span className="relative z-10">{platform.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="flex h-full flex-col gap-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-6">
          <div className="space-y-3">
            <span className="text-sm font-semibold text-slate-700">Publishing Cadence</span>
            <div className="grid gap-3">
              {CADENCE_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, cadencePreference: option.id }))
                  }
                  className={clsx(
                    "rounded-xl border px-4 py-3 text-left transition",
                    form.cadencePreference === option.id
                      ? "border-indigo-400 bg-white shadow-md shadow-indigo-100"
                      : "border-slate-200 bg-transparent hover:border-indigo-200 hover:bg-white/80"
                  )}
                >
                  <p className="text-sm font-semibold text-slate-800">{option.label}</p>
                  <p className="text-xs text-slate-500">{option.descriptor}</p>
                </button>
              ))}
            </div>
            <p className="rounded-lg border border-dashed border-indigo-200 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-700">
              {cadenceDescriptor}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-sm font-semibold text-slate-700">Content Pillars</span>
              <p className="text-xs text-slate-500">Click to remove. Capture the edges of your narrative.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.contentPillars.map((pillar) => (
                <button
                  key={pillar}
                  type="button"
                  className="rounded-full border border-slate-200 bg-white px-4 py-1 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  onClick={() => handleRemovePillar(pillar)}
                >
                  {pillar}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                placeholder="Add new pillar"
                value={pillarDraft}
                onChange={(event) => setPillarDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddPillar(pillarDraft);
                    setPillarDraft("");
                  }
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={() => {
                  handleAddPillar(pillarDraft);
                  setPillarDraft("");
                }}
                className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
              >
                Add
              </button>
            </div>
            <p className="text-xs text-slate-500">{pillarHint}</p>
          </div>

          <div className="space-y-3">
            <header>
              <span className="text-sm font-semibold text-slate-700">Active Campaigns</span>
              <p className="text-xs text-slate-500">Stack campaign assets to shape the content engine.</p>
            </header>
            <div className="space-y-4">
              {form.campaignIdeas.map((campaign) => (
                <div
                  key={campaign.title}
                  className="rounded-2xl border border-slate-200 bg-white/80 p-4 text-xs shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-800">{campaign.title}</p>
                    <button
                      type="button"
                      onClick={() => removeCampaign(campaign.title)}
                      className="text-[10px] font-semibold uppercase tracking-widest text-rose-500 transition hover:text-rose-600"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="mt-2 text-slate-600">{campaign.description}</p>
                  <p className="mt-3 font-medium text-indigo-600">CTA: {campaign.cta}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4">
              <input
                value={campaignDraft.title.startsWith("pillar:") ? "" : campaignDraft.title}
                onChange={(event) =>
                  setCampaignDraft((prev) => ({ ...prev, title: event.target.value }))
                }
                placeholder="Campaign Title"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
              <textarea
                value={campaignDraft.description}
                onChange={(event) =>
                  setCampaignDraft((prev) => ({ ...prev, description: event.target.value }))
                }
                rows={2}
                placeholder="Narrative arc or launch context"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
              <input
                value={campaignDraft.cta}
                onChange={(event) =>
                  setCampaignDraft((prev) => ({ ...prev, cta: event.target.value }))
                }
                placeholder="Primary CTA"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={addCampaign}
                className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-slate-700"
              >
                Add Campaign
              </button>
            </div>
          </div>
        </aside>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-xl shadow-slate-900/5">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-mono uppercase tracking-[0.3em] text-emerald-400">
              Run agent orchestration
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              Launch Social Pulse
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              The agent composes weekly moves, platform-specific tactics, and production shots.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={pending.status === "loading"}
            className="rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending.status === "loading" ? "Synthesizing Playbook…" : "Generate Intelligence"}
          </button>
        </div>
        {pending.status === "error" && (
          <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
            {pending.message}
          </p>
        )}
      </section>

      {response && (
        <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-6">
            <article className="rounded-3xl border border-slate-100 bg-white p-8 shadow-lg shadow-slate-900/5">
              <h3 className="text-xl font-semibold text-slate-900">Voice Operating Manual</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{response.voiceProfile}</p>
              <div className="mt-6 space-y-3">
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  Engagement Plays
                </h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  {response.engagementPrompts.map((prompt) => (
                    <li key={prompt} className="rounded-xl bg-slate-50 px-4 py-3">
                      {prompt}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 space-y-3">
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                  Analytics Rituals
                </h4>
                <ul className="space-y-2 text-sm text-slate-600">
                  {response.analyticsTips.map((tip) => (
                    <li key={tip} className="rounded-xl bg-slate-50 px-4 py-3">
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <article className="rounded-3xl border border-slate-100 bg-white p-8 shadow-lg shadow-slate-900/5">
              <h3 className="text-xl font-semibold text-slate-900">Weekly Rhythm</h3>
              <div className="mt-4 space-y-4">
                {response.weeklyPlan.map((dayPlan) => (
                  <div
                    key={dayPlan.day}
                    className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-800">{dayPlan.day}</p>
                      <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                        {dayPlan.theme}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">{dayPlan.objective}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                      {dayPlan.platformFocus.map((platform) => (
                        <span
                          key={platform}
                          className="rounded-full bg-white px-3 py-1 shadow-sm shadow-indigo-100"
                        >
                          {platform}
                        </span>
                      ))}
                    </div>
                    <ul className="mt-3 space-y-2 text-xs text-slate-600">
                      {dayPlan.deliverables.map((deliverable, index) => (
                        <li key={`${dayPlan.day}-${index}`} className="rounded-lg bg-white px-3 py-2">
                          {deliverable}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <article className="rounded-3xl border border-slate-100 bg-white p-8 shadow-lg shadow-slate-900/5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">Production Queue</h3>
                <p className="text-sm text-slate-600">
                  Pull ready-to-publish assets, copy, and CTA guidance. Filter by platform to create your sprint board.
                </p>
              </div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {response.postIdeas.map((post) => (
                <div
                  key={post.id}
                  className="rounded-3xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm"
                >
                  <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                    {post.platform}
                  </span>
                  <h4 className="mt-3 text-lg font-semibold text-slate-900">{post.title}</h4>
                  <p className="mt-3 whitespace-pre-line text-sm text-slate-600">{post.copy}</p>
                  <div className="mt-3 flex flex-wrap gap-1 text-[11px] font-medium text-slate-500">
                    {post.hashtags.map((tag) => (
                      <span key={tag} className="rounded-md bg-slate-200/70 px-2 py-1">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Visual Cue
                  </p>
                  <p className="text-sm text-slate-600">{post.visualCue}</p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Call to Action
                  </p>
                  <p className="text-sm text-slate-600">{post.callToAction}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}
    </div>
  );
}
