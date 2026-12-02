import { NextRequest, NextResponse } from "next/server";
import { eventService } from "./event.service";
import { getSessionUserId, signInRequired } from "@/server/auth/session";
import { clubService } from "@/server/clubs/club.service";

export const eventController = {
  // POST /api/events
  async createEvent(req: NextRequest) {
    try {
      const createdBy = await getSessionUserId(req);
      if (!createdBy) return signInRequired();

      const { title, description, date, venue, clubId, image } = await req.json();

      if (
        !title ||
        !description ||
        !date ||
        !venue ||
        !clubId
      ) {
        return NextResponse.json(
          { success: false, error: "Missing required fields" },
          { status: 400 }
        );
      }

      if (!(await clubService.isClubAdmin(createdBy, clubId))) {
        return NextResponse.json(
          { success: false, error: "Only club admins can create events for this club" },
          { status: 403 }
        );
      }

      const event = await eventService.createEvent({
        title,
        description,
        date: new Date(date), // ensure Date type
        venue,
        clubId,
        createdBy,
        image, // Pass image URL if provided
      });

      return NextResponse.json(
        { success: true, data: event },
        { status: 201 }
      );
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
  },

  // GET /api/events/:eventId
  async getEvent(
    _req: NextRequest,
    eventId: string
  ) {
    try {
      if (!eventId) {
        return NextResponse.json(
          { success: false, error: "Event ID required" },
          { status: 400 }
        );
      }

      const event = await eventService.getEvent(eventId);

      return NextResponse.json(
        { success: true, data: event },
        { status: 200 }
      );
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 404 }
      );
    }
  },

  // GET /api/events
  async listEvents(req: NextRequest) {
    try {
      const { searchParams } = new URL(req.url);
      const clubId = searchParams.get("clubId") || undefined;
      const includePast = searchParams.get("includePast") === "true";

      const events = await eventService.listEvents(clubId, includePast);

      return NextResponse.json(
        { success: true, data: events },
        { status: 200 }
      );
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }
  },

  // GET /api/events/:eventId/rsvp
  async getRsvpStatus(req: NextRequest, eventId: string) {
    try {
      const userId = (await getSessionUserId(req)) ?? undefined;

      const status = await eventService.getRsvpStatus(eventId, userId);

      return NextResponse.json(
        { success: true, data: { status } },
        { status: 200, headers: { "Cache-Control": "private, no-store" } }
      );
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
  },

  // PUT /api/events/:eventId/rsvp
  async rsvpEvent(
    req: NextRequest,
    eventId: string
  ) {
    try {
      const userId = await getSessionUserId(req);
      if (!userId) return signInRequired();

      const { status } = await req.json();
      if (!status) {
        return NextResponse.json(
          { success: false, error: "Missing required fields" },
          { status: 400 }
        );
      }

      const result = await eventService.rsvpEvent(
        userId,
        eventId,
        status
      );

      return NextResponse.json(
        { success: true, data: result },
        { status: 200 }
      );
    } catch (error: any) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
  },
};
