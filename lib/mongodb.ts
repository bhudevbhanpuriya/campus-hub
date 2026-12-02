import mongoose from "mongoose";

let connection: Promise<typeof mongoose> | undefined;

async function connectMongo() {
    if (!connection) {
        const uri = process.env.MONGODB_URI;
        if (!uri) throw new Error("MONGODB_URI not found");

        connection = mongoose.connect(uri).catch((error: unknown) => {
            connection = undefined;
            throw error;
        });
    }

    return connection;
}

export default connectMongo;
