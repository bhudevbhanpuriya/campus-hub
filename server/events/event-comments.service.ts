import { threadRepo } from "@/server/threads/thread.repo";
import { commentRepo } from "@/server/threads/comment.repo";
import { commentService } from "@/server/threads/comment.service";
import { eventRepo } from "./event.repo";

export const eventCommentsService = {
  async getOrCreateThreadForEvent(eventId: string) {
    const event = await eventRepo.findById(eventId);
    if (!event) {
      throw new Error("Event not found");
    }

    let thread = await threadRepo.findThread("EVENT", eventId);
    if (!thread) {
      thread = await threadRepo.createThread({
        entityType: "EVENT",
        entityId: eventId as any,
      });
    }
    return thread;
  },

  async listComments(eventId: string) {
    const thread = await this.getOrCreateThreadForEvent(eventId);
    const comments = await commentRepo.listCommentsByThread(thread._id.toString());

    // Build tree and transform to frontend format
    const commentMap = new Map<string, any>();
    (comments as any[]).forEach((c: any) => {
      commentMap.set(c._id.toString(), {
        id: c._id.toString(),
        author: {
          id: c.userId?._id?.toString() || c.userId,
          name: c.userId?.name || "Anonymous",
          avatar:
            c.userId?.name
              ? `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(c.userId.name)}&backgroundColor=0891b2`
              : "/placeholder.svg",
        },
        content: c.content,
        createdAt: c.createdAt?.toISOString?.() || new Date().toISOString(),
        votes: (c.upvotes || 0) - (c.downvotes || 0),
        userVote: null as "up" | "down" | null,
        replies: [] as any[],
      });
    });

    const roots: any[] = [];
    (comments as any[]).forEach((c: any) => {
      const item = commentMap.get(c._id.toString())!;
      const parentId = c.parentCommentId?.toString?.();
      if (!parentId) {
        roots.push(item);
      } else {
        const parent = commentMap.get(parentId);
        if (parent) parent.replies.push(item);
        else roots.push(item);
      }
    });

    return roots;
  },

  async addComment(
    eventId: string,
    data: { userId: string; content: string; parentCommentId?: string }
  ) {
    const thread = await this.getOrCreateThreadForEvent(eventId);
    const comment = await commentService.addComment({
      threadId: thread._id.toString(),
      userId: data.userId,
      content: data.content,
      parentCommentId: data.parentCommentId,
    });

    const populated = await comment.populate("userId", "name email");
    const c = populated as any;
    return {
      id: c._id.toString(),
      author: {
        id: c.userId?._id?.toString() || c.userId,
        name: c.userId?.name || "Anonymous",
        avatar: c.userId?.name
          ? `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(c.userId.name)}&backgroundColor=0891b2`
          : "/placeholder.svg",
      },
      content: c.content,
      createdAt: c.createdAt?.toISOString?.() || new Date().toISOString(),
      votes: 0,
      userVote: null,
      replies: [],
    };
  },
};
