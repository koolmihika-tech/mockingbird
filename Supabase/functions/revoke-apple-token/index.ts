// Supabase Edge Function: revokes the caller's Sign in with Apple tokens, which
// Apple requires when an account is deleted. The app calls it just before
// delete_own_account(), with a fresh authorization code from the Apple sheet, so
// no Apple tokens ever need to be stored. Deployed with JWT verification ON
// (default).
//
// Required function secrets (Apple Developer > Certificates, IDs & Profiles):
//   APPLE_TEAM_ID      10-character team ID
//   APPLE_KEY_ID       ID of a key with "Sign in with Apple" enabled
//   APPLE_PRIVATE_KEY  contents of that key's .p8 file
// Optional:
//   APPLE_CLIENT_ID    the app's bundle ID, if it ever changes
import { createClient } from "npm:@supabase/supabase-js@2";
import { decodeJwt, importPKCS8, SignJWT } from "npm:jose@5";

const TEAM_ID = Deno.env.get("APPLE_TEAM_ID");
const KEY_ID = Deno.env.get("APPLE_KEY_ID");
const PRIVATE_KEY = Deno.env.get("APPLE_PRIVATE_KEY");
const CLIENT_ID = Deno.env.get("APPLE_CLIENT_ID") ?? "com.zephyr.mockingbird";
const APPLE = "https://appleid.apple.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// Apple's "client secret" is a short-lived JWT signed with the .p8 key.
async function clientSecret(): Promise<string> {
  // Secrets pasted on one line carry literal \n sequences.
  const key = await importPKCS8(PRIVATE_KEY!.replace(/\\n/g, "\n").trim(), "ES256");
  return new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: KEY_ID! })
    .setIssuer(TEAM_ID!)
    .setSubject(CLIENT_ID)
    .setAudience(APPLE)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(key);
}

const postToApple = (path: string, params: Record<string, string>) =>
  fetch(`${APPLE}${path}`, { method: "POST", body: new URLSearchParams(params) });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  if (!TEAM_ID || !KEY_ID || !PRIVATE_KEY) {
    console.error("[revoke-apple-token] APPLE_TEAM_ID / APPLE_KEY_ID / APPLE_PRIVATE_KEY not configured");
    return json({ error: "Apple token revocation is not configured" }, 500);
  }

  try {
    const { authorizationCode } = await req.json();
    if (typeof authorizationCode !== "string" || !authorizationCode) {
      return json({ error: "authorizationCode (string) is required" }, 400);
    }

    // The anon key also passes JWT verification, so check for a real user.
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer /i, "");
    const { data } = await supabase.auth.getUser(jwt);
    if (!data?.user) return json({ error: "Not signed in" }, 401);
    const identity = data.user.identities?.find((i) => i.provider === "apple");
    if (!identity) return json({ error: "This account doesn't use Sign in with Apple" }, 400);

    const secret = await clientSecret();
    const tokenRes = await postToApple("/auth/token", {
      client_id: CLIENT_ID,
      client_secret: secret,
      code: authorizationCode,
      grant_type: "authorization_code",
    });
    const tokens = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokens.refresh_token || !tokens.id_token) {
      console.error("[revoke-apple-token] token exchange failed", tokenRes.status, tokens.error);
      return json({ error: "Apple rejected the authorization code" }, 502);
    }

    // The device may be signed in to a different Apple account than this one.
    if (decodeJwt(tokens.id_token).sub !== (identity.identity_data?.sub ?? identity.id)) {
      return json({ error: "That is a different Apple account" }, 409);
    }

    const revokeRes = await postToApple("/auth/revoke", {
      client_id: CLIENT_ID,
      client_secret: secret,
      token: tokens.refresh_token,
      token_type_hint: "refresh_token",
    });
    if (!revokeRes.ok) {
      console.error("[revoke-apple-token] revoke failed", revokeRes.status, await revokeRes.text());
      return json({ error: "Apple did not revoke the token" }, 502);
    }
    return json({ revoked: true });
  } catch (err) {
    console.error("[revoke-apple-token] caught error:", err instanceof Error ? err.message : err);
    return json({ error: "Could not revoke the Apple token" }, 500);
  }
});
