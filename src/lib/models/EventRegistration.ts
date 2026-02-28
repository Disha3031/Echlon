import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface TeamMember {
    name: string;
    email: string;
    phone: string;
}

export interface EventRegistrationDocument extends Document {
    eventId: Types.ObjectId;
    leaderId: Types.ObjectId;
    teamName: string;
    members: TeamMember[];
    registrationId: string;
    createdAt: Date;
}

const TeamMemberSchema = new Schema<TeamMember>(
    {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
    },
    { _id: false }
);

const EventRegistrationSchema = new Schema<EventRegistrationDocument>(
    {
        eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
        leaderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        teamName: { type: String, required: true },
        members: { type: [TeamMemberSchema], required: true },
        registrationId: { type: String, required: true, unique: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

// Indexes
EventRegistrationSchema.index({ registrationId: 1 }, { unique: true });
EventRegistrationSchema.index({ leaderId: 1, eventId: 1 }, { unique: true }); // prevent duplicate
EventRegistrationSchema.index({ eventId: 1 });

const EventRegistration: Model<EventRegistrationDocument> =
    mongoose.models.EventRegistration ??
    mongoose.model<EventRegistrationDocument>('EventRegistration', EventRegistrationSchema);

export default EventRegistration;
