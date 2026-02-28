import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import dbConnect from '@/lib/db';
import { authOptions } from '@/lib/auth';
import User from '@/lib/models/User';
import { SessionUser } from '@/types';

/**
 * GET /api/admin/users
 * Returns all users. Supports optional query filters:
 *  - ?paid=true   → only users who have paid
 *  - ?paid=false  → only users who have NOT paid
 *  - ?page=1&limit=50 → pagination
 *
 * Middleware already enforces admin access; this handler double-checks
 * at the DB level for defence-in-depth.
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
        const paidFilter = searchParams.get('paid');
        const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
        const limit = Math.min(100, parseInt(searchParams.get('limit') ?? '50', 10));
        const skip = (page - 1) * limit;

        // Build filter
        const filter: Record<string, unknown> = {};
        if (paidFilter === 'true') filter.hasPaid = true;
        if (paidFilter === 'false') filter.hasPaid = false;

        const [users, total] = await Promise.all([
            User.find(filter)
                .select('name email image hasPaid isAdmin passId createdAt')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            User.countDocuments(filter),
        ]);

        return NextResponse.json(
            {
                users,
                pagination: { page, limit, total, pages: Math.ceil(total / limit) },
            },
            { status: 200 }
        );
    } catch (err) {
        console.error('[GET /api/admin/users]', err);
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}
