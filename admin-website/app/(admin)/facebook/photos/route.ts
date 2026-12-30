import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getFacebookPost } from "@/lib/data/facebook-post";
import { FACEBOOK_GROUPS, homesInOrder, type PostHome } from "@/lib/facebook-post";
import { createClient } from "@/lib/supabase/server";
import { zipFiles } from "@/lib/zip";

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Only our own photo storage: a listing's photo address is text a realtor can change. */
function isOurPhoto(url: string): boolean {
  return url.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`);
}

/** 1.jpg is the first home in the text. A photo that cannot be loaded leaves a gap, so the other numbers still match. */
async function* photos(homes: PostHome[]) {
  for (const [i, home] of homes.entries()) {
    if (!isOurPhoto(home.main_image)) continue;
    const res = await fetch(home.main_image, { redirect: "error" }).catch(() => null);
    const extension = EXTENSIONS[res?.headers.get("content-type")?.split(";")[0] ?? ""];
    if (!res?.ok || !extension) continue;
    yield { name: `${i + 1}.${extension}`, data: new Uint8Array(await res.arrayBuffer()) };
  }
}

/** The first photo of each home in this week's post, numbered as in the text for `?group=`. */
export async function GET(request: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const group = FACEBOOK_GROUPS.find((g) => g.tag === request.nextUrl.searchParams.get("group"));
  const post = group && (await getFacebookPost(await createClient()));
  if (!group || !post?.homes.length) return NextResponse.json({ error: "No post for this group" }, { status: 404 });

  const zip = zipFiles(photos(homesInOrder(post.homes, group)));
  // Sent as it is made: a finished file could be larger than Vercel allows in one answer.
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await zip.next();
      if (done) controller.close();
      else controller.enqueue(value);
    },
  });
  return new Response(body, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${group.tag}-photos.zip"`,
      "cache-control": "no-store",
    },
  });
}
