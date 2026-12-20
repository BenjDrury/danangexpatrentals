import { SNIPPETS } from "@/lib/snippets";
import { CopyButton } from "./CopyButton";

export default function SnippetsPage() {
  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Snippets</h1>
      <p className="page-lead">Ready texts to paste into WhatsApp, Zalo or email, in English and Vietnamese.</p>

      <ul className="mt-6 space-y-4">
        {SNIPPETS.map((s) => (
          <li key={s.id} className="surface space-y-4 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-charcoal">{s.title}</h2>
              {s.note ? <p className="text-sm text-muted">{s.note}</p> : null}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {(
                [
                  ["English", s.en],
                  ["Tiếng Việt", s.vi],
                ] as const
              ).map(([lang, text]) => (
                <div key={lang} className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{lang}</p>
                  <p className="whitespace-pre-wrap break-words rounded-quieter border border-ocean/20 bg-ocean/5 p-3 text-sm text-charcoal">
                    {text}
                  </p>
                  <CopyButton text={text} label={`Copy ${lang === "English" ? "English" : "Vietnamese"}`} />
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
