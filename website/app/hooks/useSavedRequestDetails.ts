"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "request-details:v1";

/** Fields worth remembering between request forms. Listing/area ids are never stored. */
const FIELDS = [
  "email",
  "whatsapp",
  "zalo",
  "preferred_contact",
  "budget_range",
  "move_date",
  "length_of_stay",
] as const;

export type SavedRequestDetails = Partial<Record<(typeof FIELDS)[number], string>>;

/**
 * Remembers what the visitor typed into a request form (in this browser only, via localStorage)
 * so every later request form starts pre-filled. `loaded` flips once the saved values were read,
 * so forms can re-key themselves and pick up the defaults without a hydration mismatch.
 */
export function useSavedRequestDetails() {
  const [saved, setSaved] = useState<SavedRequestDetails>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSaved(JSON.parse(raw) as SavedRequestDetails);
    } catch {
      /* storage unavailable or corrupt: start empty */
    }
    setLoaded(true);
  }, []);

  /** Call after a successful submit. Empty fields keep the previously saved value. */
  const save = useCallback((formData: FormData) => {
    try {
      const prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as SavedRequestDetails;
      const next: SavedRequestDetails = { ...prev };
      for (const f of FIELDS) {
        const v = String(formData.get(f) || "").trim();
        if (v) next[f] = v;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore quota / privacy-mode errors */
    }
  }, []);

  return { saved, loaded, save };
}
