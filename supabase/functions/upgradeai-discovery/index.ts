import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "POST required" }, { status: 405, headers: cors });
  try {
    const auth = req.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return Response.json({ error: "Sign-in required" }, { status: 401, headers: cors });
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ error: "Invalid session" }, { status: 401, headers: cors });
    const { city, country, industry } = await req.json();
    if (![city, country, industry].every((v) => typeof v === "string" && v.trim().length > 0) || city.length > 100 || industry.length > 100) throw new Error("Enter a city, country and industry.");
    const apiKey = Deno.env.get("GOOGLE_PLACES_API_KEY");
    if (!apiKey) throw new Error("GOOGLE_PLACES_API_KEY is not configured in Supabase Edge Function secrets.");
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.websiteUri,places.nationalPhoneNumber,places.googleMapsUri,places.businessStatus" },
      body: JSON.stringify({ textQuery: industry + " in " + city + ", " + country, pageSize: 15 })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "Google Places search failed.");
    const places = (data.places || []).map((p: any) => ({
      name: p.displayName?.text || "Unnamed business",
      address: p.formattedAddress || "",
      website: p.websiteUri || "",
      phone: p.nationalPhoneNumber || "",
      mapsUrl: p.googleMapsUri || "",
      businessStatus: p.businessStatus || "UNKNOWN",
      providerId: p.id || ""
    }));
    return new Response(JSON.stringify({ places }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message || "Discovery failed" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
