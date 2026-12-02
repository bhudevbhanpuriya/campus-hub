import { type NextRequest, NextResponse } from "next/server";
import { clearSession, isSameOrigin } from "@/server/auth/session";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ success: false }, { status: 403 });

  const response = NextResponse.json({ success: true });
  await clearSession(request, response);
  return response;
}
