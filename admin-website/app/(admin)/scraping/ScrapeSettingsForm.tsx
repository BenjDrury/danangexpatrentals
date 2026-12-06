"use client";

import { useActionState, useMemo, useState } from "react";
import type { ScrapeSettings } from "@/lib/data/scrape";
import { saveScrapeSettings, type SaveState } from "./actions";

const ACTOR_INFO: Record<string, { label: string; note: string }> = {
  nice_dev: {
    label: "nice_dev — cheapest per post, full albums",
    note: "Needs a paid Apify plan (residential proxy). ~$0.0006 per post kept, ~$0.0002 per post read and dropped, ~$0.0003 per full album.",
  },
  thedoor: {
    label: "thedoor — works on any plan",
    note: "~$0.0015 per post. Photos capped at ~5 per post, no server-side author filter.",
  },
  memo23: {
    label: "memo23 — works on any plan",
    note: "~$0.0015 per post. Reports the true photo count but returns only ~5 photos.",
  },
};

export function ScrapeSettingsForm({ settings }: { settings: ScrapeSettings }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveScrapeSettings, {
    error: null,
    saved: false,
  });
  const [actor, setActor] = useState(settings.actor);
  const [perRun, setPerRun] = useState(settings.max_cost_per_run_usd);
  const [interval, setInterval] = useState(settings.interval_days);
  const [monthly, setMonthly] = useState(settings.monthly_budget_usd);

  const worstCaseMonth = useMemo(() => {
    const runs = Math.floor(30 / Math.max(1, interval));
    return Math.min(monthly, runs * perRun);
  }, [interval, perRun, monthly]);

  return (
    <form action={action} className="surface space-y-6 px-5 py-5">
      <label className="flex items-center gap-3 text-sm font-medium text-charcoal">
        <input type="checkbox" name="enabled" defaultChecked={settings.enabled} className="h-4 w-4" />
        Scheduled fetching is on
        <span className="font-normal text-muted">(manual runs always work)</span>
      </label>

      <div>
        <label className="field-label" htmlFor="actor">Scraper</label>
        <select
          id="actor"
          name="actor"
          value={actor}
          onChange={(e) => setActor(e.target.value as ScrapeSettings["actor"])}
          className="field-input"
        >
          {Object.entries(ACTOR_INFO).map(([id, i]) => (
            <option key={id} value={id}>{i.label}</option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-muted">{ACTOR_INFO[actor]?.note}</p>
      </div>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 font-display text-sm font-semibold text-charcoal">Budget</legend>
        <Field label="Monthly budget (USD)" hint="Hard stop: no run starts once this month's logged spend reaches it.">
          <input name="monthly_budget_usd" type="number" step="0.5" min="0" value={monthly}
            onChange={(e) => setMonthly(Number(e.target.value))} className="field-input" />
        </Field>
        <Field label="Max cost per run (USD)" hint="Sent to Apify as a spending cap; the run stops when it is reached.">
          <input name="max_cost_per_run_usd" type="number" step="0.05" min="0.05" value={perRun}
            onChange={(e) => setPerRun(Number(e.target.value))} className="field-input" />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 font-display text-sm font-semibold text-charcoal">How much to fetch</legend>
        <Field label="Run every (days)">
          <input name="interval_days" type="number" min="1" max="30" value={interval}
            onChange={(e) => setInterval(Number(e.target.value))} className="field-input" />
        </Field>
        <Field label="Only posts from the last (days)" hint="Older posts are never fetched, which also saves money.">
          <input name="posted_after_days" type="number" min="1" max="365" defaultValue={settings.posted_after_days} className="field-input" />
        </Field>
        <Field label="Max posts kept per run">
          <input name="max_posts_per_run" type="number" min="1" max="5000" defaultValue={settings.max_posts_per_run} className="field-input" />
        </Field>
        <Field label="Max posts read per group" hint="Caps reading on busy groups, including posts that get dropped.">
          <input name="max_posts_read_per_group" type="number" min="1" max="20000" defaultValue={settings.max_posts_read_per_group} className="field-input" />
        </Field>
        <Field label="Target listings per realtor" hint="Used to flag realtors that are ready for outreach.">
          <input name="target_listings_per_company" type="number" min="1" max="100" defaultValue={settings.target_listings_per_company} className="field-input" />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 font-display text-sm font-semibold text-charcoal">OpenAI (turns posts into listings)</legend>
        <Field label="Monthly OpenAI budget (USD)" hint="Hard stop: no more AI calls this month once reached. Duplicates and non-listings never cost anything.">
          <input name="openai_monthly_budget_usd" type="number" step="0.5" min="0" defaultValue={settings.openai_monthly_budget_usd} className="field-input" />
        </Field>
        <Field label="Max AI calls per run" hint="Roughly $0.001 per post on gpt-4.1-mini.">
          <input name="max_structure_per_run" type="number" min="0" max="1000" defaultValue={settings.max_structure_per_run} className="field-input" />
        </Field>
        <Field label="Model" hint="Measured so far: 4.1-mini ≈ $0.0009 per post, 4o-mini ≈ $0.0003. gpt-4o is about 10× pricier and not needed.">
          <select name="openai_model" defaultValue={settings.openai_model} className="field-input">
            <option value="gpt-4.1-mini">gpt-4.1-mini (recommended: good + cheap)</option>
            <option value="gpt-4o-mini">gpt-4o-mini (cheapest)</option>
            <option value="gpt-5-mini">gpt-5-mini (reasoning, less predictable cost)</option>
            <option value="gpt-4o">gpt-4o (expensive)</option>
          </select>
        </Field>
        <label className="flex items-center gap-2 self-end pb-3 text-sm text-charcoal">
          <input type="checkbox" name="auto_structure" defaultChecked={settings.auto_structure} className="h-4 w-4" />
          Create draft listings right after each fetch
        </label>
      </fieldset>

      <div className="flex flex-wrap gap-6 text-sm text-charcoal">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="only_new" defaultChecked={settings.only_new} className="h-4 w-4" />
          Only posts not seen before
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="expand_albums" defaultChecked={settings.expand_albums} className="h-4 w-4" />
          Fetch complete photo albums <span className="text-muted">(nice_dev only)</span>
        </label>
      </div>

      <p className="rounded-quieter bg-sand/60 px-3 py-2 text-xs text-muted">
        Worst case at these settings: about <strong className="text-charcoal">${worstCaseMonth.toFixed(2)}</strong> a month
        ({Math.floor(30 / Math.max(1, interval))} runs × ${perRun.toFixed(2)} cap, never above the monthly budget).
      </p>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : "Save settings"}
        </button>
        {state.saved ? <span className="text-sm text-ocean">Saved.</span> : null}
        {state.error ? <span className="text-sm text-coral-deep" role="alert">{state.error}</span> : null}
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      {children}
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
