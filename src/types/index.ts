import { ObjectId } from 'mongoose';

// ── User ─────────────────────────────────────────────────────────────────────
export interface IUser {
    _id: ObjectId;
    googleId: string;
    name: string;
    email: string;
    image?: string;
    hasPaid: boolean;
    isAdmin: boolean;
    passId?: string;
    createdAt: Date;
}

// ── Event ────────────────────────────────────────────────────────────────────
export interface IEvent {
    _id: ObjectId;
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

// ── Team Member ───────────────────────────────────────────────────────────────
export interface ITeamMember {
    name: string;
    email: string;
    phone: string;
}

// ── Event Registration ────────────────────────────────────────────────────────
export interface IEventRegistration {
    _id: ObjectId;
    eventId: ObjectId;
    leaderId: ObjectId;
    teamName: string;
    members: ITeamMember[];
    registrationId: string;
    createdAt: Date;
}

// ── Payment ───────────────────────────────────────────────────────────────────
export interface IPayment {
    _id: ObjectId;
    userId: ObjectId;
    razorpay_order_id: string;
    razorpay_payment_id?: string;
    signature?: string;
    status: 'created' | 'captured' | 'failed';
    amount: number;
    createdAt: Date;
}

// ── API Response Helpers ─────────────────────────────────────────────────────
export interface ApiSuccess<T = unknown> {
    success: true;
    data: T;
}

export interface ApiError {
    error: string;
}

// ── NextAuth Session augmentation ────────────────────────────────────────────
export interface SessionUser {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    hasPaid: boolean;
    isAdmin: boolean;
    passId?: string;
}

// ── Registration Form Input ───────────────────────────────────────────────────
export interface RegistrationInput {
    eventId: string;
    teamName: string;
    members: ITeamMember[];
}
