import * as AppleAuthentication from "expo-apple-authentication";
import * as AuthSession from "expo-auth-session";
import { getQueryParams } from "expo-auth-session/build/QueryParams";
import * as Crypto from "expo-crypto";
import * as WebBrowser from "expo-web-browser";
import { Alert } from "react-native";
import { supabase } from "../lib/supabase";
import { checkAndAwardBadges } from "./badges";

WebBrowser.maybeCompleteAuthSession();

// Set on sign-in, consumed on sign-out to close the matching user_sessions row
let currentUserId: string | null = null;
let currentAppSessionId: string | null = null;
let currentDbSessionId: string | null = null;

// The Supabase-generated user_sessions.session_id for the active session, used
// to link rows in other tables (e.g. user_activity_history) to this session.
export function getCurrentDbSessionId(): string | null {
  return currentDbSessionId;
}

async function logSessionStart(userId: string) {
  const appSessionId = Crypto.randomUUID();

  const { data, error } = await supabase
    .from("user_sessions")
    .insert({ user_id: userId, app_session_id: appSessionId, sign_in: new Date().toISOString() })
    .select("session_id")
    .single();

  if (error) {
    console.error("Failed to log session start:", error.message);
    return;
  }

  currentUserId = userId;
  currentAppSessionId = appSessionId;
  currentDbSessionId = data.session_id;
}

async function logSessionEnd() {
  if (!currentUserId || !currentAppSessionId) return;

  const { error } = await supabase
    .from("user_sessions")
    .update({ sign_out: new Date().toISOString() })
    .eq("user_id", currentUserId)
    .eq("app_session_id", currentAppSessionId);

  if (error) {
    console.error("Failed to log session end:", error.message);
    return;
  }

  currentUserId = null;
  currentAppSessionId = null;
  currentDbSessionId = null;
}

//Signing up with email, password. The username is stored as the user's display name.
export async function signUp(email: string, password: string, displayName?: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: displayName ? { data: { display_name: displayName } } : undefined,
  });

  // Surfaced in-modal by the caller rather than via a native alert.
  if (error) {
    throw error;
  }

  // Supabase returns a user but no session when email confirmation is required
  if (data.user && !data.session) {
    Alert.alert("Check Your Email", "A confirmation link has been sent to " + email + ". Please verify your email before logging in.");
  } else {
    Alert.alert("Account Created", "Welcome! You have successfully signed up.");
  }

  return data;
}

//Signing in with email, password
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  // A failed sign-in is an expected branch in the combined login/sign-up flow
  // (it routes the user to sign-up), so we surface it through the returned
  // error rather than a disruptive native alert. The caller handles messaging.
  if (error) {
    throw error;
  }

  if (data.user) {
    await logSessionStart(data.user.id);
    await checkAndAwardBadges(data.user.id);
  }

  return data;
}

//Signing in / up with Google
export async function signInWithGoogle() {
  const redirectTo = AuthSession.makeRedirectUri({ scheme: "mockingbird" });
  // Only a dev/standalone build yields mockingbird://. Expo Go yields exp://<ip>:8081
  // and web yields the page origin; each must be allow-listed in Supabase Auth, or
  // Supabase falls back to the Site URL and the auth browser never returns here.
  console.log("Google OAuth redirectTo:", redirectTo);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true },
  });

  if (error) {
    Alert.alert("Google Sign In Failed", error.message);
    throw error;
  }

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type !== "success") return null;

  console.log("Google OAuth redirect URL:", result.url);
  const { params, errorCode } = getQueryParams(result.url);
  const code = params.code;
  // The two failure stages are labelled so a TestFlight alert says where it broke:
  // "redirect" = Supabase sent an error back instead of a code; "exchange" = the
  // code came back but trading it for a session failed.
  if (!code) {
    const description = params.error_description ?? errorCode ?? "No auth code was returned.";
    Alert.alert("Google Sign In Failed", `[redirect] ${description}`);
    throw new Error(description);
  }

  // Pass the flow id from signInWithOAuth so the exchange uses this flow's own
  // PKCE verifier rather than whichever verifier was stored most recently.
  const { data: sessionData, error: sessionError } = await supabase.auth.exchangeCodeForSession(
    code,
    data.flowId ? { flowId: data.flowId } : undefined,
  );
  if (sessionError) {
    Alert.alert("Google Sign In Failed", `[exchange] ${sessionError.message}`);
    throw sessionError;
  }

  Alert.alert("Success", "You have successfully signed in with Google.");

  if (sessionData.user) {
    await logSessionStart(sessionData.user.id);
    await checkAndAwardBadges(sessionData.user.id);
  }

  return sessionData;
}

//Signing in / up with Apple, through the native iOS sheet. Returns null if the
//user closes it. Supabase needs the bundle ID listed under Auth > Providers >
//Apple > Client IDs.
export async function signInWithApple() {
  // Apple signs the hash into its token and Supabase checks it against the raw
  // value, so a stolen token can't be replayed.
  const rawNonce = Crypto.randomUUID();
  const nonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);

  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce,
    });
  } catch (e: any) {
    if (e?.code === "ERR_REQUEST_CANCELED") return null;
    throw e;
  }
  if (!credential.identityToken) throw new Error("Apple didn't return a sign-in token.");

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: credential.identityToken,
    nonce: rawNonce,
  });
  if (error) throw error;

  // Apple shares the name only the first time, so save it now or lose it.
  let user = data.user;
  const name = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(" ");
  if (name && !user.user_metadata?.display_name) {
    try {
      user = (await updateDisplayName(name)).user;
    } catch (e) {
      console.error("Failed to save the name from Apple:", e);
    }
  }

  await logSessionStart(user.id);
  await checkAndAwardBadges(user.id);
  return { user };
}

//Signing out
export async function signOut() {
    await logSessionEnd();
    const { error } = await supabase.auth.signOut();
    return { error };
}

//Asks Apple to revoke this app's access, as Apple requires on account deletion.
//Revoking needs a fresh authorization code, so the Apple sheet opens again.
async function revokeAppleAccess(): Promise<"revoked" | "cancelled" | "failed"> {
  try {
    // Someone can also be signed in to this account on Android or the web.
    if (!(await AppleAuthentication.isAvailableAsync())) return "failed";
    const { authorizationCode } = await AppleAuthentication.signInAsync();
    if (!authorizationCode) return "failed";
    const { error } = await supabase.functions.invoke("revoke-apple-token", { body: { authorizationCode } });
    if (error) throw error;
    return "revoked";
  } catch (e: any) {
    if (e?.code === "ERR_REQUEST_CANCELED") return "cancelled";
    console.error("Failed to revoke Apple access:", e);
    return "failed";
  }
}

//Permanently deletes the signed-in account and its data, then signs out. Needs
//Supabase/migrations/20261229_delete_account.sql. Throws if nothing was deleted,
//and returns false if the user backed out at the Apple sheet.
export async function deleteAccount(): Promise<boolean> {
  const { data: sessionData } = await supabase.auth.getSession();
  const usesApple = !!sessionData.session?.user.app_metadata?.providers?.includes("apple");
  // Must come first: the function only accepts a user who still exists.
  const apple = usesApple ? await revokeAppleAccess() : null;
  if (apple === "cancelled") return false;

  const { error } = await supabase.rpc("delete_own_account");
  if (error) throw error;

  currentUserId = null;
  currentAppSessionId = null;
  currentDbSessionId = null;
  // Local scope: the server-side sessions went with the account.
  await supabase.auth.signOut({ scope: "local" });

  // A problem at Apple's end shouldn't stop someone deleting their account, but
  // they can finish the job themselves.
  if (apple === "failed") {
    Alert.alert(
      "Account Deleted",
      "Your account is gone, but we couldn't disconnect it from Apple. To do that, open Settings on your iPhone, tap your name, then Sign in with Apple, and remove Mockingbird."
    );
  }
  return true;
}

//Setting the user's display name
export async function updateDisplayName(displayName: string) {
  const { data, error } = await supabase.auth.updateUser({
    data: { display_name: displayName },
  });

  if (error) throw error;
  return data;
}