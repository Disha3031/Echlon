import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/lib/db';
import { authOptions } from '@/lib/auth';
import User from '@/lib/models/User';
import EventRegistration from '@/lib/models/EventRegistration';
import { toCSV } from '@/lib/utils/csv';
import { SessionUser } from '@/types';

/**
 * GET /api/admin/export
 * Exports data as CSV for admin download.
 *
 * Query:
 *  - ?type=users           → all users
 *  - ?type=registrations   → all registrations (flat, one row per member)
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
        const type = searchParams.get('type') ?? 'users';

        let csv = '';
        let filename = '';

        if (type === 'users') {
            const users = await User.find({})
                .select('name email hasPaid isAdmin passId createdAt')
                .lean();

            const rows = users.map((u) => ({
                Name: u.name,
                Email: u.email,
                'Has Paid': u.hasPaid ? 'Yes' : 'No',
                'Is Admin': u.isAdmin ? 'Yes' : 'No',
                'Pass ID': u.passId ?? '',
                'Joined At': new Date(u.createdAt).toISOString(),
            }));

            csv = toCSV(rows);
            filename = `echelon-users-${Date.now()}.csv`;
        } else if (type === 'registrations') {
            // Flatten registrations — one row per team member for easy analysis
            const regs = await EventRegistration.aggregate([
                {
                    $lookup: {
                        from: 'events', localField: 'eventId', foreignField: '_id', as: 'event',
                    },
                },
                { $unwind: { path: '$event', preserveNullAndEmptyArrays: true } },
                {
                    $lookup: {
                        from: 'users', localField: 'leaderId', foreignField: '_id', as: 'leader',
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
                        eventDate: '$event.date',
                        leaderEmail: '$leader.email',
                    },
                },
                { $sort: { createdAt: -1 } },
            ]);

            // Flatten: one CSV row per member
            const rows: Record<string, string>[] = [];
            for (const reg of regs) {
                for (const member of reg.members) {
                    rows.push({
                        'Reg ID': reg.registrationId,
                        'Team Name': reg.teamName,
                        'Event': reg.eventTitle ?? '',
                        'Venue': reg.eventVenue ?? '',
                        'Event Date': reg.eventDate ?? '',
                        'Leader Email': reg.leaderEmail ?? '',
                        'Member Name': member.name,
                        'Member Email': member.email,
                        'Member Phone': member.phone,
                        'Registered At': new Date(reg.createdAt).toISOString(),
                    });
                }
            }

            csv = toCSV(rows);
            filename = `echelon-registrations-${Date.now()}.csv`;
        } else {
            return NextResponse.json({ error: 'Invalid type. Use type=users or type=registrations' }, { status: 400 });
        }

        return new NextResponse(csv, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });
    } catch (err) {
        console.error('[GET /api/admin/export]', err);
        return NextResponse.json({ error: 'Export failed' }, { status: 500 });
    }
}
