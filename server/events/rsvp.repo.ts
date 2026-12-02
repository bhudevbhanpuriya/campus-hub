import connectMongo from "@/lib/mongodb";
import type { ClientSession } from "mongoose";
import RSVP, { type IRSVP } from "../models/rsvp.model";

export const rsvpRepo = {
    async createOrUpdateRSVP(data: IRSVP, session: ClientSession) {
        await connectMongo();
        const filter = { userId: data.userId, eventId: data.eventId };

        if (data.status === "NOT_GOING") {
            const previous = await RSVP.findOneAndDelete(filter, { session });
            return previous && previous.status !== "NOT_GOING" ? -1 : 0;
        }

        const previous = await RSVP.findOneAndUpdate(
            filter,
            { $set: { status: data.status } },
            { returnDocument: "before", upsert: true, runValidators: true, session }
        );
        return !previous || previous.status === "NOT_GOING" ? 1 : 0;
    },

    async findUserRSVP(userId : string , eventId : string){
        await connectMongo();
        return RSVP.findOne({userId , eventId}).lean();
    },

    async listEventAttendees(eventId : string){
        await connectMongo();
        return RSVP.find({eventId}).populate('userId').lean();
    },

    async listUserEvents(userId : string){
        await connectMongo();
        return RSVP.find({userId}).populate('eventId').lean();
    }
}
