import connectMongo from "@/lib/mongodb";
import type { ClientSession } from "mongoose";
import Event, { IEvent } from "../models/event.model";
import Club from "../models/club.model";

const clubDetails = { path: "clubId", select: "name logo", model: Club };

// Helper function to transform event from database format to frontend format
function transformEventForFrontend(event: any) {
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
            id: (event.clubId?._id ?? event.clubId)?.toString() ?? null,
            name: event.clubId?.name || "Unknown Club",
            avatar: event.clubId?.logo || `https://api.dicebear.com/9.x/initials/svg?seed=${event.clubId?.name || 'Club'}&backgroundColor=0891b2`,
        },
        attendeeCount: event.rsvpCount || 0,
        interestedCount: 0, // TODO: Calculate from RSVPs
        image: event.image || "/placeholder.svg",
        time: eventDate.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        }),
    };
}

export const eventRepo = {
    async createEvent(data: {
        title: string;
        description: string;
        date: Date;
        venue: string;
        clubId: string;
        createdBy: string;
        image?: string;
    }) {
        await connectMongo();
        const exists = await Event.findOne({ title: data.title, clubId: data.clubId });
        if (exists) return exists;

        const newEvent = await Event.create(data);
        return newEvent;
    },

    async findById(eventId: string) {
        await connectMongo();
        const event = await Event.findById(eventId)
            .populate(clubDetails)
            .lean();

        if (!event) return null;
        return transformEventForFrontend(event);
    },

    async findForRsvp(eventId: string, session: ClientSession) {
        await connectMongo();
        return Event.findById(eventId).select("createdBy date").session(session).lean();
    },

    async listUpcomingEvents(clubId?: string) {
        await connectMongo();

        const query: any = {
            date: { $gte: new Date() }
        };

        if (clubId) {
            query.clubId = clubId;
        }

        const events = await Event.find(query)
            .populate(clubDetails)
            .sort({ date: 1 })
            .lean();

        return events.map(transformEventForFrontend);
    },

    async listEvents(clubId?: string, includePast = false) {
        await connectMongo();

        const query: any = {};
        if (clubId) {
            query.clubId = clubId;
        }
        if (!includePast) {
            query.date = { $gte: new Date() };
        }

        const events = await Event.find(query)
            .populate(clubDetails)
            .sort({ date: 1 })
            .lean();

        return events.map(transformEventForFrontend);
    },

    async adjustRsvpCount(eventId: string, change: number, session: ClientSession) {
        await connectMongo();
        return Event.updateOne(
            { _id: eventId },
            { $inc: { rsvpCount: change } },
            { session }
        );
    }
}
