import connectMongo from "@/lib/mongodb";
import user , {IUser} from "@/server/models/user.model";

export const userRepo = {
    async create(data: Pick<IUser , 'email' | 'passwordHash' |'name'| 'role'>){
        await connectMongo();
        return user.create(data);
    },

    async findByEmail(email : string){
        await connectMongo();
        return user.findOne({email}).lean();
    },

    async findById(id : string){
        await connectMongo();
        return user.findById(id).lean();
    },

    async findOrCreateGoogleUser(identity: { googleSubject: string; email: string; name: string }) {
        await connectMongo();
        await user.init();
        const { googleSubject, email, name } = identity;
        return user.findOneAndUpdate(
            { googleSubject },
            { $setOnInsert: { email, name, role: "STUDENT" } },
            { upsert: true, returnDocument: "after" },
        );
    },

    async findByGoogleSubject(googleSubject: string) {
        await connectMongo();
        return user.findOne({ googleSubject }).lean();
    },

    async linkGoogleUser(userId: string, email: string, googleSubject: string) {
        await connectMongo();
        await user.init();
        return user.findOneAndUpdate(
            { _id: userId, email, googleSubject: { $in: [null, googleSubject] } },
            { $set: { googleSubject } },
            { returnDocument: "after" },
        );
    },

    async existsByEmail(email : string){
        await connectMongo();
        return user.exists({email});
    }
}

