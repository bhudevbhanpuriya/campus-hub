import type { NextRequest } from "next/server";
import { getGoogleConfig, googleRedirect, startGoogleSignIn } from "@/server/auth/google";
import { getSessionUserId } from "@/server/auth/session";

export async function GET(request: NextRequest) {
  const flow = request.nextUrl.searchParams.get("flow");
  const returnTo = flow === "link" ? "/me" : flow === "register" ? "/auth/register" : "/auth/login";

  try {
    const config = getGoogleConfig();
    if (!config) return googleRedirect(request.nextUrl.origin, returnTo, "unavailable");

    const linkUserId = flow === "link" ? await getSessionUserId(request) : null;
    if (flow === "link" && !linkUserId) {
      return googleRedirect(config.origin, "/auth/login", "sign-in-required");
    }

    return await startGoogleSignIn(config, returnTo, linkUserId);
  } catch {
    return googleRedirect(request.nextUrl.origin, returnTo, "failed");
  }
}
