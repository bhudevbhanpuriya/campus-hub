import mongoose, { Schema, type Types } from "mongoose";

interface SessionRecord {
  tokenHash: string;
  userId: Types.ObjectId;
  expiresAt: Date;
}

const SessionSchema = new Schema<SessionRecord>({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default (mongoose.models.Session as mongoose.Model<SessionRecord> | undefined)
  ?? mongoose.model<SessionRecord>("Session", SessionSchema);
