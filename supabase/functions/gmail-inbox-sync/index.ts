// Gmail Inbox sync for Everest Webmail.
// Deploy as: supabase functions deploy gmail-inbox-sync --no-verify-jwt
// Secrets: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI,
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ADMIN = "everestwaling@gmail.com";
const SCOPES = "https://www.googleapis.com/auth/gmail.readonly";
const allowedOrigins = new Set([
  "https://everestjapanese.com.np",
  "https://www.everestjapanese.com.np",
  "https://mail.everestjapanese.com.np",
]);
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://everestjapanese.com.np",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Vary": "Origin",
});
const json = (data: unknown, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });
const env = (key: string) => {
  const value = Deno.env.get(key);
  if (!value) throw new Error("Missing server secret: " + key);
  return value;
};
const adminDb = () => createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));

function decodePart(data: string): string {
  try {
    const normalized = data.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch { return ""; }
}
function findText(payload: any): string {
  if (!payload) return "";
  if (payload.mimeType === "text/plain" && payload.body?.data) return decodePart(payload.body.data);
  for (const part of payload.parts || []) {
    const found = findText(part);
    if (found) return found;
  }
  if (payload.body?.data && payload.mimeType === "text/html") {
    return decodePart(payload.body.data).replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  }
  return "";
}
function header(headers: any[], name: string): string {
  return headers?.find(h => h.name?.toLowerCase() === name.toLowerCase())?.value || "";
}

Deno.serve(async req => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  const url = new URL(req.url);
  try {
    const db = adminDb();
    const clientId = env("GOOGLE_CLIENT_ID");
    const clientSecret = env("GOOGLE_CLIENT_SECRET");
    const redirectUri = env("GOOGLE_REDIRECT_URI");

    if (req.method === "GET" && url.searchParams.has("code") && url.searchParams.has("state")) {
      const state = url.searchParams.get("state") || "";
      const code = url.searchParams.get("code") || "";
      if (!state || !code) return new Response("Google authorization was not completed.", { status: 400 });
      const { data: stateRow, error: stateError } = await db.from("gmail_oauth_states")
        .select("state,created_at").eq("state", state).maybeSingle();
      if (stateError || !stateRow || Date.now() - new Date(stateRow.created_at).getTime() > 10 * 60 * 1000) {
        return new Response("Invalid or expired authorization state. Please connect Gmail again.", { status: 400 });
      }
      await db.from("gmail_oauth_states").delete().eq("state", state);
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
      });
      const tokens = await tokenRes.json();
      if (!tokenRes.ok || !tokens.refresh_token) return new Response("Google did not return a refresh token. Revoke the previous app grant and connect again.", { status: 400 });
      const profileRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", { headers: { Authorization: "Bearer " + tokens.access_token } });
      const profile = await profileRes.json();
      if (!profileRes.ok || profile.emailAddress?.toLowerCase() !== ADMIN) return new Response("Please authorize the Gmail account " + ADMIN + " only.", { status: 403 });
      const { error: saveError } = await db.from("gmail_oauth_tokens").upsert({
        id: 1, email: profile.emailAddress, refresh_token: tokens.refresh_token,
        updated_at: new Date().toISOString(),
      });
      if (saveError) throw saveError;
      return Response.redirect("https://everestjapanese.com.np/webmail.html?gmail=connected", 303);
    }

    if (req.method === "GET" && url.searchParams.get("mode") === "authorize") {
      const state = crypto.randomUUID();
      const { error } = await db.from("gmail_oauth_states").insert({ state });
      if (error) throw error;
      const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      authUrl.search = new URLSearchParams({
        client_id: clientId, redirect_uri: redirectUri, response_type: "code",
        scope: SCOPES, access_type: "offline", prompt: "consent", state,
        include_granted_scopes: "true",
      }).toString();
      return Response.redirect(authUrl.toString(), 302);
    }

    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
    const auth = req.headers.get("Authorization");
    if (!auth) return json({ error: "Sign in required" }, 401, origin);
    const userClient = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
      global: { headers: { Authorization: auth } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || user?.email?.toLowerCase() !== ADMIN) return json({ error: "Unauthorized account" }, 403, origin);

    const { data: stored, error: tokenError } = await db.from("gmail_oauth_tokens")
      .select("refresh_token,email").eq("id", 1).maybeSingle();
    if (tokenError) throw tokenError;
    if (!stored?.refresh_token) return json({ error: "Gmail is not connected yet. Use Connect Gmail first." }, 409, origin);

    const refreshRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: stored.refresh_token, grant_type: "refresh_token" }),
    });
    const refreshed = await refreshRes.json();
    if (!refreshRes.ok) return json({ error: "Google token refresh failed. Reconnect Gmail: " + (refreshed.error_description || refreshed.error || "unknown error") }, 401, origin);

    const listRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=50&q=in%3Ainbox", {
      headers: { Authorization: "Bearer " + refreshed.access_token },
    });
    const listed = await listRes.json();
    if (!listRes.ok) return json({ error: listed.error?.message || "Could not read Gmail inbox." }, 502, origin);
    const messages = listed.messages || [];
    let saved = 0;
    for (const item of messages) {
      const detailRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/" + encodeURIComponent(item.id) + "?format=full", {
        headers: { Authorization: "Bearer " + refreshed.access_token },
      });
      const detail = await detailRes.json();
      if (!detailRes.ok) continue;
      const headers = detail.payload?.headers || [];
      const from = header(headers, "From");
      const to = header(headers, "To") || ADMIN;
      const subject = header(headers, "Subject") || "(No subject)";
      const dateHeader = header(headers, "Date");
      const receivedAt = dateHeader && !Number.isNaN(Date.parse(dateHeader)) ? new Date(dateHeader).toISOString() : new Date(Number(detail.internalDate || Date.now())).toISOString();
      const body = findText(detail.payload) || detail.snippet || "";
      const { error: insertError } = await db.from("emails").upsert({
        gmail_message_id: item.id, from_email: from, to_email: to,
        subject, body, folder: "inbox", received_at: receivedAt,
      }, { onConflict: "gmail_message_id", ignoreDuplicates: true });
      if (!insertError) saved++;
      else if (!insertError.message?.includes("duplicate")) throw insertError;
    }
    return json({ ok: true, checked: messages.length, saved, account: stored.email, message: "Gmail inbox sync completed." }, 200, origin);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected Gmail sync error." }, 500, origin);
  }
});
