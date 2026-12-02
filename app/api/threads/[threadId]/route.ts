import { commentController } from "@/server/threads/comment.controller";
import type { NextRequest } from "next/server";

type Context = { params: Promise<{ threadId: string }> };

export async function POST(req: NextRequest, { params }: Context) {
    const { threadId } = await params;
    return commentController.createComment(req, threadId);
}

export async function GET(req: NextRequest, { params }: Context) {
    const { threadId } = await params;
    return commentController.listComments(req, threadId);
}
