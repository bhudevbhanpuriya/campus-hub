import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId, signInRequired } from "@/server/auth/session";
import { commentService } from "./comment.service";

export const commentController = {
  async createComment(
    req: NextRequest,
    threadId: string 
  ) {
    try {
      const userId = await getSessionUserId(req);
      if (!userId) return signInRequired();

      const { content, parentCommentId } = await req.json();
      
      if (!content) {
        return NextResponse.json(
          { success: false, error: "Missing required fields" },
          { status: 400 }
        );
      }

      const comment = await commentService.addComment({
        threadId,
        userId,
        content,
        parentCommentId,
      });

      return NextResponse.json(
        { success: true, data: comment },
        { status: 201 }
      );
    } catch (err: any) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 400 }
      );
    }
  },

  async listComments(
    req: NextRequest,
    threadId : string
  ) {
    try {
      const comments = await commentService.listRootComments(
        threadId
      );

      return NextResponse.json(
        { success: true, data: comments },
        { status: 200 }
      );
    } catch (err: any) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 400 }
      );
    }
  },

  async listReplies(
    req: NextRequest,
    { params }: { params: { commentId: string } }
  ) {
    try {
      const replies = await commentService.listReplies(params.commentId);

      return NextResponse.json(
        { success: true, data: replies },
        { status: 200 }
      );
    } catch (err: any) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 400 }
      );
    }
  },
};
