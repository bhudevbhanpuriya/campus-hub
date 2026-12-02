import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId, signInRequired } from "@/server/auth/session";
import { clubCommentsService } from "./club-comments.service";

export const clubCommentsController = {
  async listComments(clubId: string) {
    try {
      if (!clubId) {
        return NextResponse.json(
          { success: false, error: "Club ID required" },
          { status: 400 }
        );
      }

      const comments = await clubCommentsService.listComments(clubId);
      return NextResponse.json(
        { success: true, data: comments },
        { status: 200 }
      );
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
  },

  async addComment(req: NextRequest, clubId: string) {
    try {
      if (!clubId) {
        return NextResponse.json(
          { success: false, error: "Club ID required" },
          { status: 400 }
        );
      }

      const userId = await getSessionUserId(req);
      if (!userId) return signInRequired();

      const { content, parentCommentId } = await req.json();
      const trimmedContent = typeof content === "string" ? content.trim() : "";

      if (!trimmedContent) {
        return NextResponse.json(
          { success: false, error: "Content required" },
          { status: 400 }
        );
      }

      const comment = await clubCommentsService.addComment(clubId, {
        userId,
        content: trimmedContent,
        parentCommentId,
      });

      return NextResponse.json(
        { success: true, data: comment },
        { status: 201 }
      );
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
  },
};
