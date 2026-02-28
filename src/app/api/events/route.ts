import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Event from '@/lib/models/Event';

/**
 * GET /api/events
 * Returns all events with lean projection (no Mongoose overhead).
 * ISR-compatible: responses are cache-tagged for revalidation.
 */
export async function GET() {
    try {
        await dbConnect();

        const events = await Event.find({})
            .select('title description rules venue date time teamBased minTeamSize maxTeamSize category imageUrl')
            .lean();

        return NextResponse.json({ events }, { status: 200 });
    } catch (err) {
        console.error('[GET /api/events]', err);
        return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
    }
}

// Tell Next.js to revalidate this route every hour (ISR)
export const revalidate = 3600;
