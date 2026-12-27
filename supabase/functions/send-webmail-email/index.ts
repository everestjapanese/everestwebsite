// Supabase Edge Function: send-webmail-email
// Required secrets: RESEND_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY,
// SUPABASE_SERVICE_ROLE_KEY. Deploy with JWT verification enabled.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const allowedOrigins = new Set(["https://everestjapanese.com.np", "https://www.everestjapanese.com.np", "https://mail.everestjapanese.com.np"]);
const corsFor = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://everestjapanese.com.np",
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
});
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsFor(req.headers.get("Origin")) });
  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { ...corsFor(req.headers.get("Origin")), "Content-Type": "application/json" } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Sign in required" }, 401);
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user || user.email?.toLowerCase() !== "info@everestjapanese.com.np") {
      return json({ error: "Unauthorized account" }, 403);
    }
    const { to, subject, body } = await req.json();
    if (typeof to !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) ||
        typeof subject !== "string" || !subject.trim() ||
        typeof body !== "string" || !body.trim()) {
      return json({ error: "Valid recipient, subject and message are required." }, 400);
    }
    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) return json({ error: "RESEND_API_KEY is not configured." }, 500);
    const sendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Everest Japanese Language Institute <info@everestjapanese.com.np>",
        to: [to.trim()],
        subject: subject.trim(),
        text: body,
        reply_to: "info@everestjapanese.com.np"
      })
    });
    const sent = await sendRes.json();
    if (!sendRes.ok) return json({ error: sent.message || "Resend could not send the email." }, 502);
    const admin = createClient(url, service);
    const { error: dbError } = await admin.from("emails").insert({
      from_email: "info@everestjapanese.com.np",
      to_email: to.trim(),
      subject: subject.trim(),
      body,
      folder: "sent",
      resend_id: sent.id
    });
    if (dbError) return json({ error: "Email sent, but saving it to Sent failed: " + dbError.message, sent: true }, 500);
    return json({ ok: true, id: sent.id });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Unexpected server error" }, 500);
  }
});
