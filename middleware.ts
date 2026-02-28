import { withAuth, NextRequestWithAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

/**
 * Edge Middleware — runs before every matched request.
 *
 * Protection layers:
 *  1. Unauthenticated users are redirected to /login (pages) or receive 401 (API).
 *  2. Requests to /api/admin/* additionally require the user's email to be in
 *     the ADMIN_EMAILS env variable; non-admins receive 403.
 */
export default withAuth(
    function middleware(req: NextRequestWithAuth) {
        const { pathname } = req.nextUrl;
        const token = req.nextauth.token;

        // ── Admin route guard ────────────────────────────────────────────────────
        if (pathname.startsWith('/api/admin') || pathname.startsWith('/admin')) {
            const adminEmails = (process.env.ADMIN_EMAILS ?? '')
                .split(',')
                .map((e) => e.trim().toLowerCase())
                .filter(Boolean);

            const userEmail = token?.email?.toLowerCase() ?? '';

            if (!adminEmails.includes(userEmail)) {
                // API requests get JSON 403; page requests redirect home
                if (pathname.startsWith('/api/')) {
                    return new NextResponse(
                        JSON.stringify({ error: 'Forbidden: admin access required' }),
                        { status: 403, headers: { 'Content-Type': 'application/json' } }
                    );
                }
                return NextResponse.redirect(new URL('/', req.url));
            }
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            // Let withAuth handle the JWT check; return true means "token is present"
            authorized: ({ token }) => !!token,
        },
        pages: {
            signIn: '/login',
        },
    }
);

export const config = {
    matcher: [
        '/dashboard/:path*',
        '/admin/:path*',
        '/api/registration/:path*',
        '/api/payment/:path*',
        '/api/admin/:path*',
    ],
};
