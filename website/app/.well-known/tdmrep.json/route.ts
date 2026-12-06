export const revalidate = 86400;

/** W3C TDM Reservation Protocol: text-and-data-mining rights are reserved. */
export function GET() {
  return Response.json(
    [{ location: "/", "tdm-reservation": 1, "tdm-policy": "https://danangexpatrentals.com/for-ai#usage-policy" }],
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
