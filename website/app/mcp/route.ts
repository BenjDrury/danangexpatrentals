import { createMcpHandler } from "@modelcontextprotocol/server";
import { USAGE_POLICY_SHORT, isBulkCrawler } from "@/lib/ai-policy";
import { CORS_HEADERS, json } from "@/lib/api-utils";
import { createServer } from "@/lib/mcp-server";
import { absoluteUrl } from "@/lib/seo";

/**
 * Our MCP server: people add this address in ChatGPT or Claude to search our homes there.
 * Open to everyone, like /api/listings. It reads no cookies and knows no accounts, so any website may call it
 * and there is no Origin check. Tools, limits and fields: lib/mcp-server.ts.
 */
export const dynamic = "force-dynamic";

const HEADERS = {
  ...CORS_HEADERS,
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Last-Event-ID",
};

const handler = createMcpHandler((ctx) => createServer(ctx.requestInfo!), {
  onerror: (error) => console.error("MCP:", error.message),
});

export function OPTIONS() {
  return new Response(null, { status: 204, headers: HEADERS });
}

/** A person who opens the address in a browser gets the instructions. Assistants get the standard "use POST". */
export async function GET(request: Request) {
  if (request.headers.get("accept")?.includes("text/html")) return Response.redirect(absoluteUrl("/for-ai#chatgpt-claude"), 307);
  return handler.fetch(request);
}

export async function POST(request: Request) {
  if (isBulkCrawler(request.headers.get("user-agent"))) {
    return json({ ok: false, error: "Automated bulk access is not permitted.", usage_policy: USAGE_POLICY_SHORT }, 403);
  }
  const res = await handler.fetch(request);
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, headers });
}
