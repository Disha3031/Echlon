import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Event from '@/lib/models/Event';

/**
 * GET /api/events/[eventId]
 * Returns a single event by its MongoDB _id.
 */
export async function GET(
    _req: NextRequest,
    { params }: { params: { eventId: string } }
) {
    try {
        await dbConnect();

        const event = await Event.findById(params.eventId).lean();

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        return NextResponse.json({ event }, { status: 200 });
    } catch (err) {
        console.error('[GET /api/events/[eventId]]', err);
        return NextResponse.json({ error: 'Failed to fetch event' }, { status: 500 });
    }
}

export const revalidate = 3600;
