import { CORS_HEADERS } from "@/lib/api-utils";
import { SITE_NAME, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * Personal Agent Protocol 1.0 (personalagentprotocol.org): tells personal agents they may browse the site and
 * which open tools exist. We offer agents no sign-in, so there is no `auth`. `domain` must be the host serving this.
 */
export function GET() {
  const base = getSiteUrl();
  return Response.json(
    {
      protocol_version: "1.0",
      organization: { name: SITE_NAME, domain: new URL(base).host, logo_uri: `${base}/icon-512.png` },
      web: {},
      apis: [
        {
          type: "mcp",
          url: `${base}/mcp`,
          description:
            "Search homes for rent in Da Nang and Hoi An, see typical asking rents, and send a rental request when the renter agrees. Free, no sign-in.",
        },
        {
          type: "openapi",
          url: `${base}/openapi.json`,
          description: "The same listing search and rental request as a plain HTTP API. Free, no key.",
        },
      ],
    },
    { headers: CORS_HEADERS }
  );
}
