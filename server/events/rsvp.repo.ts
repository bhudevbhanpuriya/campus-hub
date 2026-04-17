import connectMongo from "@/lib/mongodb";
import RSVP , {IRSVP , RSVPStatus} from "../models/rsvp.model";
import Event from "../models/event.model";

export const rsvpRepo = {
    async createOrUpdateRSVP(data: IRSVP) {
        await connectMongo();

        if (data.status === "NOT_GOING") {
            await RSVP.deleteOne({ userId: data.userId, eventId: data.eventId });
            return null;
        }

        const rsvp = await RSVP.findOneAndUpdate(
            { userId: data.userId, eventId: data.eventId },
            { $set: { status: data.status } },
            { new: true, upsert: true }
        );
        return rsvp;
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