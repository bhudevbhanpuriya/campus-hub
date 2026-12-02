import { randomBytes } from "node:crypto";
import { CodeChallengeMethod, OAuth2Client } from "google-auth-library";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { userRepo } from "@/server/users/user.repo";
import { authCookieOptions } from "./session";

const transactionCookie = authCookieOptions.secure ? "__Host-campus_google" : "campus_google";
const transactionLifetime = 10 * 60;
const transactionSchema = z.object({
  state: z.string(),
  nonce: z.string(),
  verifier: z.string(),
  expiresAt: z.number(),
  returnTo: z.enum(["/auth/login", "/auth/register", "/me"]),
  linkUserId: z.string().nullable(),
});

type Transaction = z.infer<typeof transactionSchema>;

export function getGoogleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) return null;

  const redirectUrl = new URL(redirectUri);
  const client = new OAuth2Client({ clientId, clientSecret, redirectUri });
  return { client, clientId, origin: redirectUrl.origin };
}

type GoogleConfig = NonNullable<ReturnType<typeof getGoogleConfig>>;

export async function startGoogleSignIn(
  { client }: GoogleConfig,
  returnTo: Transaction["returnTo"],
  linkUserId: string | null,
) {
  const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync();
  const transaction: Transaction = {
    state: randomBytes(32).toString("base64url"),
    nonce: randomBytes(32).toString("base64url"),
    verifier: codeVerifier,
    expiresAt: Date.now() + transactionLifetime * 1000,
    returnTo,
    linkUserId,
  };
  const authorizationUrl = new URL(client.generateAuthUrl({
    scope: ["openid", "email", "profile"],
    state: transaction.state,
    code_challenge: codeChallenge,
    code_challenge_method: CodeChallengeMethod.S256,
    prompt: "select_account",
  }));
  authorizationUrl.searchParams.set("nonce", transaction.nonce);

  const response = NextResponse.redirect(authorizationUrl);
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(
    transactionCookie,
    Buffer.from(JSON.stringify(transaction)).toString("base64url"),
    { ...authCookieOptions, maxAge: transactionLifetime },
  );
  return response;
}

export function readGoogleSignIn(request: NextRequest) {
  const encoded = request.cookies.get(transactionCookie)?.value;
  if (!encoded) return null;
  try {
    const result = transactionSchema.safeParse(JSON.parse(Buffer.from(encoded, "base64url").toString()));
    return result.success && result.data.expiresAt > Date.now() ? result.data : null;
  } catch {
    return null;
  }
}

export function googleRedirect(origin: string, path: Transaction["returnTo"], status?: string) {
  const url = new URL(path, origin);
  if (status) url.searchParams.set("google", status);
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(transactionCookie, "", { ...authCookieOptions, maxAge: 0 });
  return response;
}

export async function getGoogleIdentity(
  { client, clientId }: GoogleConfig,
  code: string,
  transaction: Transaction,
) {
  const { tokens } = await client.getToken({ code, codeVerifier: transaction.verifier });
  if (!tokens.id_token) throw new Error("Google did not return an ID token");

  const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: clientId });
  const claims = ticket.getPayload();
  if (!claims?.sub || !claims.email || claims.email_verified !== true || claims.nonce !== transaction.nonce) {
    throw new Error("Google did not return a verified identity");
  }

  const email = claims.email.toLowerCase();
  return {
    googleSubject: claims.sub,
    email,
    name: claims.name?.trim() || email.split("@")[0],
  };
}

type GoogleIdentity = Awaited<ReturnType<typeof getGoogleIdentity>>;

function isDuplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

export async function findGoogleUser(identity: GoogleIdentity) {
  try {
    return await userRepo.findOrCreateGoogleUser(identity);
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
    return userRepo.findByGoogleSubject(identity.googleSubject);
  }
}

export async function linkGoogleUser(userId: string, identity: GoogleIdentity) {
  try {
    return await userRepo.linkGoogleUser(userId, identity.email, identity.googleSubject);
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
    return null;
  }
}
