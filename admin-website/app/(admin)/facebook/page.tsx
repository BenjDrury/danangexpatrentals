import { apartmentSlugUrl } from "@/lib/apartment-slug";
import { requireAdmin } from "@/lib/auth";
import { getFacebookPost, getRequestCounts, getUsdVndRate } from "@/lib/data/facebook-post";
import { FACEBOOK_GROUPS, areaName, homeType, postText } from "@/lib/facebook-post";
import { createClient } from "@/lib/supabase/server";
import { CopyButton } from "../snippets/CopyButton";
import { ActionButton } from "./ActionButton";
import { makeNewPost, setPosted, swapHome } from "./actions";

export const dynamic = "force-dynamic";

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Ho_Chi_Minh" });

export default async function FacebookPage() {
  if (!(await requireAdmin())) return null;
  const db = await createClient();
  const [post, rate, requests] = await Promise.all([getFacebookPost(db), getUsdVndRate(db), getRequestCounts(db)]);

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Facebook posts</h1>
      <p className="page-lead">
        Every 7 days you get 5 new homes from partner accounts, $300 to $500 a month, confirmed in the last 14 days. Copy the
        text, download the photos (numbered in the order of the text), open the group, and post both. Leave a day or two between the groups.
      </p>

      {!post ? (
        <div className="surface mt-6 space-y-3 px-5 py-6">
          <p className="text-sm text-muted">No post yet. The daily job makes the first one at 8:00 Vietnam time.</p>
          <ActionButton action={makeNewPost} label="Make it now" className="btn-primary" />
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <section className="surface px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-charcoal">Homes, picked {day(post.createdAt)}</h2>
              <ActionButton action={makeNewPost} label="Pick 5 new homes" />
            </div>
            <ul className="mt-3 divide-y divide-line">
              {post.homes.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span className="min-w-0">
                    <a href={apartmentSlugUrl(h)} target="_blank" rel="noreferrer" className="font-medium text-ocean hover:underline">
                      {h.title}
                    </a>
                    <span className="block text-xs text-muted">
                      {homeType(h)} · {areaName(h.area_id)} · confirmed {day(h.last_validity_check)}
                    </span>
                  </span>
                  <ActionButton action={swapHome.bind(null, post.id, h.id)} label="Swap" className="btn-secondary !px-3 !py-1.5 !text-xs" />
                </li>
              ))}
            </ul>
          </section>

          {post.homes.length
            ? FACEBOOK_GROUPS.map((g) => {
                const text = postText(post.homes, g, rate);
                const posted = post.postedTags.includes(g.tag);
                return (
                  <section key={g.tag} className="surface space-y-3 px-5 py-4">
                    <div>
                      <h2 className="text-base font-semibold text-charcoal">{g.name}</h2>
                      <p className="text-sm text-muted">
                        {posted ? "Posted this week. " : ""}Requests from this group so far: {requests[g.tag]}
                      </p>
                    </div>
                    <p className="whitespace-pre-wrap break-words rounded-quieter border border-ocean/20 bg-ocean/5 p-3 text-sm text-charcoal">
                      {text}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <CopyButton text={text} label="Copy text" />
                      <a href={`/facebook/photos?group=${g.tag}`} download className="btn-secondary">
                        Download photos
                      </a>
                      <a href={g.url} target="_blank" rel="noreferrer" className="btn-secondary">
                        Open group
                      </a>
                      <ActionButton
                        action={setPosted.bind(null, post.id, g.tag, !posted)}
                        label={posted ? "Not posted after all" : "I posted it"}
                        className={posted ? "btn-secondary" : "btn-primary"}
                      />
                    </div>
                  </section>
                );
              })
            : null}
        </div>
      )}
    </div>
  );
}
