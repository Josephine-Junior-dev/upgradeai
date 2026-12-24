// Optional server-side PageSpeed proxy for later Supabase integration.
// Deploy with: supabase functions deploy upgradeai-pagespeed
// Store PAGESPEED_API_KEY with: supabase secrets set PAGESPEED_API_KEY=...
// This endpoint is not called by the current static frontend.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "POST required" }, { status: 405, headers: cors });
  try {
    const { url, strategy = "mobile" } = await req.json();
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error("A public http(s) URL is required.");
    if (!["mobile", "desktop"].includes(strategy)) throw new Error("Invalid strategy.");
    const key = Deno.env.get("PAGESPEED_API_KEY");
    if (!key) throw new Error("PAGESPEED_API_KEY is not configured.");
    const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    endpoint.searchParams.set("url", parsed.toString());
    endpoint.searchParams.set("strategy", strategy);
    for (const c of ["performance", "accessibility", "best-practices", "seo"]) endpoint.searchParams.append("category", c);
    endpoint.searchParams.set("key", key);
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(60000) });
    const payload = await response.json();
    return new Response(JSON.stringify(payload), { status: response.status, headers: { ...cors, "Content-Type": "application/json" } });
  } catch (error) {
    return Response.json({ error: error.message || "Audit failed" }, { status: 400, headers: cors });
  }
});
