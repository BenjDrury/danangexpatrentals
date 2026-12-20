import type { Apartment } from "types";
import { getServiceRoleClient } from "@/lib/supabase/server";

/** A post our regular group scrape already stored. Reusing it costs nothing. */
export type ScrapedPost = {
  text: string;
  /** Durable URLs in our storage. */
  images: string[];
  /** The listing the scrape made from it, if any. */
  apartment: Apartment | null;
};

export async function findScrapedPost(postId: string): Promise<ScrapedPost | null> {
  const service = getServiceRoleClient();
  if (!service) return null;
  const { data: post } = await service
    .from("scrape_raw_posts")
    .select("body, images, apartment_id")
    .eq("source", "facebook")
    .eq("post_id", postId)
    .maybeSingle();
  if (!post) return null;

  const { data: apartment } = post.apartment_id
    ? await service.from("apartments").select("*").eq("id", post.apartment_id).maybeSingle()
    : { data: null };

  const images = Array.isArray(post.images)
    ? (post.images as unknown[]).filter((u): u is string => typeof u === "string" && u.startsWith("http"))
    : [];
  return { text: String(post.body ?? ""), images, apartment: (apartment as Apartment | null) ?? null };
}
