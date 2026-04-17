import { threadRepo } from "@/server/threads/thread.repo";
import { commentRepo } from "@/server/threads/comment.repo";
import { commentService } from "@/server/threads/comment.service";
import { clubRepo } from "./club.repo";

export const clubCommentsService = {
  async getOrCreateThreadForClub(clubId: string) {
    const club = await clubRepo.findById(clubId);
    if (!club) {
      throw new Error("Club not found");
    }

    let thread = await threadRepo.findThread("CLUB", clubId);
    if (!thread) {
      thread = await threadRepo.createThread({
        entityType: "CLUB",
        entityId: clubId as any,
      });
    }

    return thread;
  },

  async listComments(clubId: string) {
    const thread = await this.getOrCreateThreadForClub(clubId);
    const comments = await commentRepo.listCommentsByThread(thread._id.toString());

    const commentMap = new Map<string, any>();
    (comments as any[]).forEach((c: any) => {
      commentMap.set(c._id.toString(), {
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
    clubId: string,
    data: { userId: string; content: string; parentCommentId?: string }
  ) {
    const thread = await this.getOrCreateThreadForClub(clubId);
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
