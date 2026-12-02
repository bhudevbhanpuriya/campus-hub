import { authController } from "@/server/auth/auth.controller";
import type { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    return authController.register(req);
}
