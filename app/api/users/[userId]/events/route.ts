import { NextRequest, NextResponse } from "next/server";
import connectMongo from "@/lib/mongodb";
import { getSessionUserId, signInRequired } from "@/server/auth/session";
import RSVP from "@/server/models/rsvp.model";
import Event from "@/server/models/event.model";
import Club from "@/server/models/club.model";

type Params = {
  params: Promise<{
    userId: string;
  }>;
};

// Helper function to transform event from database format to frontend format
function transformEventForFrontend(event: any, rsvpStatus: string) {
  const now = new Date();
  const eventDate = new Date(event.date);
  const isToday = eventDate.toDateString() === now.toDateString();

  let status: "UPCOMING" | "TODAY" | "PAST";
  if (eventDate < now && !isToday) {
    status = "PAST";
  } else if (isToday) {
    status = "TODAY";
  } else {
    status = "UPCOMING";
  }

  return {
    id: event._id.toString(),
    title: event.title,
    description: event.description,
    date: event.date.toISOString(),
    venue: event.venue,
    status,
    club: {
      id: event.clubId?._id?.toString() || event.clubId,
      name: event.clubId?.name || "Unknown Club",
      avatar:
        event.clubId?.logo ||
        `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(event.clubId?.name || "Club")}&backgroundColor=0891b2`,
    },
    attendeeCount: event.rsvpCount || 0,
    interestedCount: 0,
    image: event.image || "/placeholder.svg",
    time: eventDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
    rsvpStatus,
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const userId = await getSessionUserId(req);
    if (!userId) return signInRequired();
    const { userId: requestedUserId } = await params;
    if (requestedUserId !== userId) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await connectMongo();

    // Find all RSVPs for this user
    const rsvps = await RSVP.find({ userId }).populate({
      path: "eventId",
      model: Event,
      populate: {
        path: "clubId",
        select: "name logo",
        model: Club,
      },
    }).lean();

    // Transform the events data
    const events = rsvps
      .filter((r) => r.eventId && r.status !== "NOT_GOING") // Filter out null events and NOT_GOING
      .map((r: any) => {
        return transformEventForFrontend(r.eventId, r.status);
      });

    return NextResponse.json(
      { success: true, data: events },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error: any) {
    console.error("Error fetching user events:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
