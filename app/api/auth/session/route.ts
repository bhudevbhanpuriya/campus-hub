import { type NextRequest, NextResponse } from "next/server";
import { toAuthUser } from "@/server/auth/auth.service";
import { getSessionUserId } from "@/server/auth/session";
import { userRepo } from "@/server/users/user.repo";

export async function GET(request: NextRequest) {
  const userId = await getSessionUserId(request);
  const user = userId ? await userRepo.findById(userId) : null;
  return NextResponse.json(
    { user: user ? toAuthUser(user) : null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
