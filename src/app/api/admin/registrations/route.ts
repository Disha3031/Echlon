import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/lib/db';
import { authOptions } from '@/lib/auth';
import EventRegistration from '@/lib/models/EventRegistration';
import { SessionUser } from '@/types';

/**
 * GET /api/admin/registrations
 * Returns all registrations with event and leader details.
 * Supports:
 *  - ?eventId=<id>    → filter by event
 *  - ?page=1&limit=50 → pagination
 */
export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
        }

        const sessionUser = session.user as SessionUser;
        if (!sessionUser.isAdmin) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        await dbConnect();

        const { searchParams } = new URL(req.url);
        const eventId = searchParams.get('eventId');
        const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
        const limit = Math.min(200, parseInt(searchParams.get('limit') ?? '50', 10));
        const skip = (page - 1) * limit;

        // Build match stage
        const matchStage: Record<string, unknown> = {};
        if (eventId) {
            const { Types } = await import('mongoose');
            if (Types.ObjectId.isValid(eventId)) {
                matchStage.eventId = new Types.ObjectId(eventId);
            }
        }

        const [registrations, total] = await Promise.all([
            EventRegistration.aggregate([
                { $match: matchStage },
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
                    $lookup: {
                        from: 'users',
                        localField: 'leaderId',
                        foreignField: '_id',
                        as: 'leader',
                    },
                },
                { $unwind: { path: '$leader', preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        registrationId: 1,
                        teamName: 1,
                        members: 1,
                        createdAt: 1,
                        eventTitle: '$event.title',
                        eventVenue: '$event.venue',
                        leaderName: '$leader.name',
                        leaderEmail: '$leader.email',
                    },
                },
                { $sort: { createdAt: -1 } },
                { $skip: skip },
                { $limit: limit },
            ]),
            EventRegistration.countDocuments(matchStage),
        ]);

        return NextResponse.json(
            {
                registrations,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) },
            },
            { status: 200 }
        );
    } catch (err) {
        console.error('[GET /api/admin/registrations]', err);
        return NextResponse.json({ error: 'Failed to fetch registrations' }, { status: 500 });
    }
}
