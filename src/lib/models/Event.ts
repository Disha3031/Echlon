import mongoose, { Schema, Document, Model } from 'mongoose';

export interface EventDocument extends Document {
    title: string;
    description: string;
    rules: string[];
    venue: string;
    date: string;
    time: string;
    teamBased: boolean;
    minTeamSize: number;
    maxTeamSize: number;
    category?: string;
    imageUrl?: string;
}

const EventSchema = new Schema<EventDocument>(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        rules: [{ type: String }],
        venue: { type: String, required: true },
        date: { type: String, required: true },
        time: { type: String, required: true },
        teamBased: { type: Boolean, default: true },
        minTeamSize: { type: Number, default: 2 },
        maxTeamSize: { type: Number, default: 5 },
        category: { type: String },
        imageUrl: { type: String },
    },
    { timestamps: true }
);

const Event: Model<EventDocument> =
    mongoose.models.Event ?? mongoose.model<EventDocument>('Event', EventSchema);

export default Event;
