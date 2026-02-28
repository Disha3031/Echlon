import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/lib/db';
import { authOptions } from '@/lib/auth';
import EventRegistration from '@/lib/models/EventRegistration';
import User from '@/lib/models/User';
import { SessionUser } from '@/types';

/**
 * GET /api/registration/user
 * Returns all registrations for the currently logged-in user,
 * with the event title populated via aggregation.
 */
export async function GET() {
    try {
        // ── Auth check ────────────────────────────────────────────────────────────
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
        }

        const sessionUser = session.user as SessionUser;

        await dbConnect();

        // Resolve user's ObjectId
        const dbUser = await User.findOne({ email: sessionUser.email }).lean();
        if (!dbUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // ── Aggregate registrations with event title ───────────────────────────────
        const registrations = await EventRegistration.aggregate([
            { $match: { leaderId: dbUser._id } },
            {
                $lookup: {
                    from: 'events',
                    localField: 'eventId',
                    foreignField: '_id',
                    as: 'event',
                },
            },
            { $unwind: { path: '$event', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    registrationId: 1,
                    teamName: 1,
                    members: 1,
                    createdAt: 1,
                    eventId: 1,
                    eventTitle: '$event.title',
                    eventVenue: '$event.venue',
                    eventDate: '$event.date',
                    eventTime: '$event.time',
                },
            },
            { $sort: { createdAt: -1 } },
        ]);

        return NextResponse.json({ registrations }, { status: 200 });
    } catch (err) {
        console.error('[GET /api/registration/user]', err);
        return NextResponse.json({ error: 'Failed to fetch registrations' }, { status: 500 });
    }
}
