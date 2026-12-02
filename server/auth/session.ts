import { createHash, randomBytes } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import connectMongo from "@/lib/mongodb";
import Session from "@/server/models/session.model";

const sessionDuration = 7 * 24 * 60 * 60;
export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

const sessionCookie = authCookieOptions.secure ? "__Host-campus_session" : "campus_session";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function isSameOrigin(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin" || site === "none";

  const origin = request.headers.get("origin");
  return origin === null || origin === request.nextUrl.origin;
}

export async function getSessionUserId(request: NextRequest) {
  if (request.method !== "GET" && !isSameOrigin(request)) return null;

  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return null;

  await connectMongo();
  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();

  return session?.userId.toString() ?? null;
}

export async function setSession(response: NextResponse, userId: string) {
  const token = randomBytes(32).toString("base64url");
  await connectMongo();
  await Session.create({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + sessionDuration * 1000),
  });
  response.cookies.set(sessionCookie, token, { ...authCookieOptions, maxAge: sessionDuration });
}

export async function clearSession(request: NextRequest, response: NextResponse) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (token) {
    await connectMongo();
    await Session.deleteOne({ tokenHash: hashToken(token) });
  }
  response.cookies.set(sessionCookie, "", { ...authCookieOptions, maxAge: 0 });
}

export function signInRequired() {
  return NextResponse.json({ success: false, error: "Sign in required" }, { status: 401 });
}
