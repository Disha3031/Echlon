import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import dbConnect from '@/lib/db';
import { authOptions } from '@/lib/auth';
import Event from '@/lib/models/Event';
import EventRegistration from '@/lib/models/EventRegistration';
import User from '@/lib/models/User';
import { generateRegistrationId } from '@/lib/utils/generateId';
import { SessionUser } from '@/types';

// ── Validation schema ─────────────────────────────────────────────────────────
const MemberSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
});

const RegistrationSchema = z.object({
    eventId: z.string().min(1, 'eventId is required'),
    teamName: z.string().min(2, 'Team name must be at least 2 characters').max(50),
    members: z.array(MemberSchema).min(2, 'Team must have at least 2 members').max(5, 'Team cannot exceed 5 members'),
});

/**
 * POST /api/registration
 * Creates a new team registration for a paid user.
 *
 * Guards:
 *  - Must be authenticated (middleware handles this, we double-check)
 *  - user.hasPaid must be true
 *  - No duplicate registration (leaderId + eventId compound unique)
 *  - Member count must satisfy event's min/max constraints
 */
export async function POST(req: NextRequest) {
    try {
        // ── Auth check ────────────────────────────────────────────────────────────
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
        }

        const sessionUser = session.user as SessionUser;

        if (!sessionUser.hasPaid) {
            return NextResponse.json(
                { error: 'Payment required: please purchase an Event Pass before registering' },
                { status: 403 }
            );
        }

        // ── Body validation ───────────────────────────────────────────────────────
        const body = await req.json();
        const parsed = RegistrationSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: parsed.error.errors[0].message },
                { status: 422 }
            );
        }

        const { eventId, teamName, members } = parsed.data;

        await dbConnect();

        // ── Fetch event and validate team size against event constraints ──────────
        const event = await Event.findById(eventId).lean();
        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        if (members.length < event.minTeamSize || members.length > event.maxTeamSize) {
            return NextResponse.json(
                {
                    error: `Team size for "${event.title}" must be between ${event.minTeamSize} and ${event.maxTeamSize} members`,
                },
                { status: 422 }
            );
        }

        // ── Fetch the DB user to get their ObjectId ───────────────────────────────
        const dbUser = await User.findOne({ email: sessionUser.email }).lean();
        if (!dbUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const leaderId = dbUser._id;

        // ── Duplicate registration check ──────────────────────────────────────────
        const existing = await EventRegistration.findOne({ leaderId, eventId }).lean();
        if (existing) {
            return NextResponse.json(
                { error: 'You have already registered for this event' },
                { status: 409 }
            );
        }

        // ── Generate unique registration ID and create the record ─────────────────
        const registrationId = generateRegistrationId();

        const registration = await EventRegistration.create({
            eventId,
            leaderId,
            teamName,
            members,
            registrationId,
        });

        return NextResponse.json(
            {
                registrationId: registration.registrationId,
                eventId: registration.eventId,
                eventTitle: event.title,
                teamName: registration.teamName,
                leaderName: members[0].name,
                createdAt: registration.createdAt,
            },
            { status: 201 }
        );
    } catch (err: unknown) {
        // MongoDB duplicate key error (race condition fallback)
        if (
            err instanceof Error &&
            'code' in err &&
            (err as { code?: number }).code === 11000
        ) {
            return NextResponse.json(
                { error: 'You have already registered for this event' },
                { status: 409 }
            );
        }
        console.error('[POST /api/registration]', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
