import connectMongo from "@/lib/mongodb";       
import Club, { IClub } from "../models/club.model";

// Helper function to transform club from database format to frontend format
function transformClubForFrontend(club: any) {
    return {
        id: club._id.toString(),
        name: club.name,
        description: club.description,
        category: club.category,
        memberCount: club.membersCount || 0,
        image: club.coverImage || "/placeholder.svg",
        avatar: club.logo || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(club.name || 'Club')}&backgroundColor=0891b2`,
    };
}

export const clubRepo = {
    async createClub(data: Pick<IClub, 'name' | 'description' | 'category' | 'logo' | 'coverImage' | 'membersCount'>) {
        await connectMongo();
        return Club.create(data);
    },

    async findById(id: string) {
        await connectMongo();
        const club = await Club.findById(id).lean();
        if (!club) return null;
        return transformClubForFrontend(club);
    },

    async findByName(name: string) {
        await connectMongo();
        return Club.findOne({ name }).lean(); 
    },

    async listClubs() {
        await connectMongo();
        const clubs = await Club.find({}).lean();
        return clubs.map(transformClubForFrontend);
    },

    async incrementMemberCount(id: string) {
        await connectMongo();
        return Club.findByIdAndUpdate(
            id,
            { $inc: { membersCount: 1 } },
            { new: true }
        );
    },

    async decrementMemberCount(id: string) {
        await connectMongo();
        return Club.findByIdAndUpdate(
            id,
            { $inc: { membersCount: -1 } },
            { new: true }
        );
    }
}