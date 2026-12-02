import connectMongo from "@/lib/mongodb";
import { eventRepo } from "./event.repo";
import { rsvpRepo } from "./rsvp.repo";
import type { RSVPStatus } from "../models/rsvp.model";

export const eventService = {
  async createEvent(data: {
    title: string;
    description: string;
    date: Date;
    venue: string;
    clubId: string;
    createdBy: string;
    image?: string;
  }) {
    const { title, description, date, venue, clubId, createdBy, image } = data;

    if (!title || !description || !date || !venue || !clubId || !createdBy) {
      throw new Error("Missing required fields");
    }

    if (new Date(date) < new Date()) {
      throw new Error("Event date cannot be in the past");
    }

    const event = await eventRepo.createEvent({
      title,
      description,
      date,
      venue,
      clubId,
      createdBy,
      image,
    });

    return {
      id: event._id,
      title: event.title,
      date: event.date,
      venue: event.venue,
    };
  },

  async getEvent(eventId: string) {
    if (!eventId) throw new Error("Event ID required");

    const event = await eventRepo.findById(eventId);
    if (!event) throw new Error("Event not found");

    return event;
  },

  async getRsvpStatus(eventId: string, userId?: string) {
    if (!eventId) throw new Error("Event ID required");
    if (!userId) return null;

    const rsvp = await rsvpRepo.findUserRSVP(userId, eventId);
    return rsvp?.status ?? null;
  },

  async listEvents(clubId?: string, includePast?: boolean) {
    return eventRepo.listEvents(clubId, includePast);
  },

  async rsvpEvent(
    userId: string,
    eventId: string,
    status: RSVPStatus
  ) {
    if (!userId || !eventId || !status) {
      throw new Error("Missing required fields");
    }

    const db = await connectMongo();
    await db.connection.transaction(async (session) => {
      const event = await eventRepo.findForRsvp(eventId, session);
      if (!event) throw new Error("Event not found");

      if (event.createdBy?.toString() === userId) {
        throw new Error("Cannot RSVP to your own event");
      }

      if (event.date < new Date()) {
        throw new Error("Event already started");
      }

      const countChange = await rsvpRepo.createOrUpdateRSVP({ userId, eventId, status }, session);
      if (countChange !== 0) {
        await eventRepo.adjustRsvpCount(eventId, countChange, session);
      }
    });

    return { success: true, status };
  },
};
