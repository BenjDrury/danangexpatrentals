"use client";

import { useEffect } from "react";
import { capture } from "@/lib/analytics";

/** Counts a visit that came from the email about new requests. */
export function useAlertClick() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("from") !== "alert") return;
    capture("lead_alert_email_clicked");
    // Off the address, so a reload does not count as another click.
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);
}
