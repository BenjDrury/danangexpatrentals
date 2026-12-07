import { GOOD_SCORE } from "@/lib/listing-quality";

export function QualityBar({ score }: { score: number }) {
  const color = score >= GOOD_SCORE ? "bg-palm" : score >= 50 ? "bg-ocean" : "bg-coral";
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-semibold text-charcoal">{score}%</span>
    </div>
  );
}
