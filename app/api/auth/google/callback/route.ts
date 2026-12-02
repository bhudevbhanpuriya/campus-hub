import type { NextRequest } from "next/server";
import {
  findGoogleUser,
  getGoogleConfig,
  getGoogleIdentity,
  googleRedirect,
  linkGoogleUser,
  readGoogleSignIn,
} from "@/server/auth/google";
import { getSessionUserId, setSession } from "@/server/auth/session";

export async function GET(request: NextRequest) {
  const transaction = readGoogleSignIn(request);
  const returnTo = transaction?.returnTo ?? "/auth/login";

  try {
    const config = getGoogleConfig();
    if (!config) return googleRedirect(request.nextUrl.origin, returnTo, "unavailable");

    const { searchParams } = request.nextUrl;
    if (!transaction || searchParams.get("state") !== transaction.state) {
      return googleRedirect(config.origin, returnTo, "expired");
    }
    if (searchParams.get("error") === "access_denied") {
      return googleRedirect(config.origin, returnTo, "cancelled");
    }

    const code = searchParams.get("code");
    if (!code) return googleRedirect(config.origin, returnTo, "failed");

    const identity = await getGoogleIdentity(config, code, transaction);
    if (transaction.linkUserId) {
      if (await getSessionUserId(request) !== transaction.linkUserId) {
        return googleRedirect(config.origin, "/auth/login", "sign-in-required");
      }

      const user = await linkGoogleUser(transaction.linkUserId, identity);
      return googleRedirect(config.origin, "/me", user ? "linked" : "link-conflict");
    }

    const user = await findGoogleUser(identity);
    if (!user) return googleRedirect(config.origin, returnTo, "account-exists");

    const response = googleRedirect(config.origin, "/me");
    await setSession(response, user._id.toString());
    return response;
  } catch {
    return googleRedirect(request.nextUrl.origin, returnTo, "failed");
  }
}
