import { NextRequest, NextResponse } from "next/server";
import { eventCommentsService } from "./event-comments.service";

export const eventCommentsController = {
  async listComments(eventId: string) {
    try {
      if (!eventId) {
        return NextResponse.json(
          { success: false, error: "Event ID required" },
          { status: 400 }
        );
      }

      const comments = await eventCommentsService.listComments(eventId);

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

  async addComment(req: NextRequest, eventId: string) {
    try {
      if (!eventId) {
        return NextResponse.json(
          { success: false, error: "Event ID required" },
          { status: 400 }
        );
      }

      const body = await req.json();
      const { userId, content, parentCommentId } = body;
      const trimmedContent = typeof content === "string" ? content.trim() : "";

      if (!userId || !trimmedContent) {
        return NextResponse.json(
          { success: false, error: "userId and content required" },
          { status: 400 }
        );
      }

      const comment = await eventCommentsService.addComment(eventId, {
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
