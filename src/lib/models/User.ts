import mongoose, { Schema, Document, Model } from 'mongoose';

export interface UserDocument extends Document {
    googleId: string;
    name: string;
    email: string;
    image?: string;
    hasPaid: boolean;
    isAdmin: boolean;
    passId?: string;
    createdAt: Date;
}

const UserSchema = new Schema<UserDocument>(
    {
        googleId: { type: String, required: true, unique: true },
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        image: { type: String },
        hasPaid: { type: Boolean, default: false },
        isAdmin: { type: Boolean, default: false },
        passId: { type: String },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

// Indexes
UserSchema.index({ googleId: 1 }, { unique: true });
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ hasPaid: 1 });

const User: Model<UserDocument> =
    mongoose.models.User ?? mongoose.model<UserDocument>('User', UserSchema);

export default User;
