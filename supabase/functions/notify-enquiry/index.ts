// Supabase Edge Function: notify-enquiry
// Secret required: RESEND_API_KEY. Keep this key in Supabase Edge Function secrets only.
const allowedOrigins = new Set([
  "https://everestjapanese.com.np",
  "https://www.everestjapanese.com.np"
]);
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://everestjapanese.com.np",
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
});
// Best-effort per-instance throttle. Keep database insert as the source of truth.
const attempts = new Map<string, number[]>();
Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers = { ...cors(origin), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  const respond = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), { status, headers });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  if (origin && !allowedOrigins.has(origin)) return respond({ error: "Origin not allowed" }, 403);
  try {
    const data = await req.json();
    // Honeypot: silently accept automated submissions without sending email.
    if (typeof data.website === "string" && data.website.trim()) return respond({ ok: true });
    const fullName = typeof data.full_name === "string" ? data.full_name.trim().slice(0, 120) : "";
    const phone = typeof data.phone === "string" ? data.phone.trim().slice(0, 40) : "";
    const interest = typeof data.interest === "string" ? data.interest.trim().slice(0, 120) : "";
    const preference = typeof data.class_preference === "string" ? data.class_preference.trim().slice(0, 80) : "";
    const message = typeof data.message === "string" ? data.message.trim().slice(0, 3000) : "";
    if (!fullName || !phone) return respond({ error: "Name and phone number are required." }, 400);
    const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    const now = Date.now();
    const recent = (attempts.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
    if (recent.length >= 4) return respond({ error: "Please wait before sending another enquiry." }, 429);
    recent.push(now);
    attempts.set(ip, recent);
    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return respond({ error: "Email notification is not configured yet." }, 503);
    const text = [
      "A new enquiry was submitted through the Everest Japanese Language Institute website.",
      "",
      "Name: " + fullName,
      "Phone: " + phone,
      "Interested in: " + (interest || "Not specified"),
      "Class preference: " + (preference || "Not specified"),
      "",
      "Message:",
      message || "No message provided"
    ].join("\n");
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Everest Japanese Language Institute <info@everestjapanese.com.np>",
        to: ["everestwaling@gmail.com"],
        subject: "New website enquiry — " + fullName,
        text,
        reply_to: "info@everestjapanese.com.np"
      })
    });
    const result = await sent.json();
    if (!sent.ok) return respond({ error: result.message || "Email notification could not be sent." }, 502);
    return respond({ ok: true, id: result.id });
  } catch (error) {
    return respond({ error: error instanceof Error ? error.message : "Unexpected error" }, 500);
  }
});
