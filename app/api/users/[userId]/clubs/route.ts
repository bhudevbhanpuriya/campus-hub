import { NextRequest, NextResponse } from "next/server";
import connectMongo from "@/lib/mongodb";
import { getSessionUserId, signInRequired } from "@/server/auth/session";
import ClubMember from "@/server/models/clubMember.model";
import Club from "@/server/models/club.model";

type Params = {
  params: Promise<{
    userId: string;
  }>;
};

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const userId = await getSessionUserId(req);
    if (!userId) return signInRequired();
    const { userId: requestedUserId } = await params;
    if (requestedUserId !== userId) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await connectMongo();

    // Find all club memberships for this user
    const memberships = await ClubMember.find({ userId })
      .populate({ path: "clubId", model: Club })
      .lean();

    // Transform the clubs data
    const clubs = memberships
      .filter((m) => m.clubId) // Filter out any null clubIds
      .map((m: any) => {
        const club = m.clubId;
        return {
          id: club._id.toString(),
          name: club.name,
          description: club.description,
          category: club.category,
          memberCount: club.membersCount || 0,
          image: club.coverImage || "/placeholder.svg",
          avatar:
            club.logo ||
            `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(club.name || "Club")}&backgroundColor=0891b2`,
        };
      });

    return NextResponse.json(
      { success: true, data: clubs },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: any) {
    console.error("Error fetching user clubs:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
