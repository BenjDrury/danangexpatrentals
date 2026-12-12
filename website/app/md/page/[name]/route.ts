import { MD_HEADERS } from "@/lib/guide-markdown";
import { pageMarkdown } from "@/lib/page-markdown";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const body = await pageMarkdown((await params).name);
  if (body == null) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: MD_HEADERS });
}
