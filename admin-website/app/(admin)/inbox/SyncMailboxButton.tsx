"use client";

import { useState, useTransition } from "react";
import { syncMailbox } from "./actions";

export function SyncMailboxButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={pending}
        className="btn-secondary !px-3 !py-1.5 !text-xs disabled:opacity-60"
        onClick={() =>
          start(async () => {
            setMsg(null);
            const r = await syncMailbox();
            setMsg(r.ok ? `Checked ${r.scanned} emails, ${r.added} from known contacts.` : r.error);
          })
        }
      >
        {pending ? "Reading mailbox…" : "Sync email"}
      </button>
      {msg ? <span className="text-xs text-muted">{msg}</span> : null}
    </div>
  );
}
