"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { makeFacebookPost, setFacebookPosted, swapFacebookHome } from "@/lib/data/facebook-post";
import { createClient } from "@/lib/supabase/server";

type Result = { error?: string };

function done(result: Result): Result {
  revalidatePath("/facebook");
  revalidatePath("/tasks");
  return result;
}

export async function makeNewPost(): Promise<Result> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  try {
    return done({ error: (await makeFacebookPost(await createClient())).reason });
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function swapHome(postId: string, homeId: string): Promise<Result> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  try {
    return done(await swapFacebookHome(await createClient(), postId, homeId));
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function setPosted(postId: string, tag: string, posted: boolean): Promise<Result> {
  if (!(await requireAdmin())) return { error: "Unauthorized." };
  try {
    return done(await setFacebookPosted(await createClient(), postId, tag, posted));
  } catch (e) {
    return { error: (e as Error).message };
  }
}
