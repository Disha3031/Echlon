import { NextAuthOptions, Session, User as NextAuthUser } from 'next-auth';
import { JWT } from 'next-auth/jwt';
import { Account } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import dbConnect from '@/lib/db';
import User from '@/lib/models/User';

// ── Augment next-auth types ───────────────────────────────────────────────────
declare module 'next-auth' {
    interface Session {
        user: {
            id: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
            hasPaid: boolean;
            isAdmin: boolean;
            passId?: string | null;
        };
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        userId?: string;
        hasPaid?: boolean;
        isAdmin?: boolean;
        passId?: string | null;
    }
}

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
    ],

    // JWT strategy — no DB sessions, keeps things lightweight
    session: { strategy: 'jwt' },

    callbacks: {
        /**
         * Fires on every sign-in.
         * Upserts the User document so we always have a MongoDB record.
         */
        async signIn({
            user,
            account,
        }: {
            user: NextAuthUser;
            account: Account | null;
        }) {
            if (account?.provider !== 'google') return false;
            try {
                await dbConnect();
                await User.findOneAndUpdate(
                    { googleId: account.providerAccountId },
                    {
                        $set: {
                            name: user.name ?? '',
                            email: user.email ?? '',
                            image: user.image ?? '',
                            googleId: account.providerAccountId,
                        },
                    },
                    { upsert: true, new: true, setDefaultsOnInsert: true }
                );
                return true;
            } catch (err) {
                console.error('[NextAuth] signIn error:', err);
                return false;
            }
        },

        /**
         * Runs every time a JWT is created or updated.
         * On initial login (account is present) we fetch the DB user and embed
         * custom fields into the token so downstream requests are fast (no DB hit).
         */
        async jwt({ token, account }: { token: JWT; account: Account | null }) {
            if (account) {
                try {
                    await dbConnect();
                    const dbUser = await User.findOne({
                        googleId: account.providerAccountId,
                    }).lean();
                    if (dbUser) {
                        token.userId = String(dbUser._id);
                        token.hasPaid = dbUser.hasPaid;
                        token.isAdmin = dbUser.isAdmin;
                        token.passId = dbUser.passId ?? null;
                    }
                } catch (err) {
                    console.error('[NextAuth] jwt error:', err);
                }
            }
            return token;
        },

        /**
         * Exposes the custom JWT fields on `session.user` for client components.
         */
        async session({ session, token }: { session: Session; token: JWT }) {
            session.user.id = token.userId ?? '';
            session.user.hasPaid = token.hasPaid ?? false;
            session.user.isAdmin = token.isAdmin ?? false;
            session.user.passId = token.passId ?? null;
            return session;
        },
    },

    pages: {
        signIn: '/login',
    },
};
