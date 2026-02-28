import mongoose from 'mongoose';

declare global {
    // Allow global `var` declarations in Node.js
    // eslint-disable-next-line no-var
    var mongoose: {
        conn: typeof import('mongoose') | null;
        promise: Promise<typeof import('mongoose')> | null;
    };
}

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable in .env.local');
}

/**
 * Global cache so Mongoose connections survive Hot Module Replacement in dev.
 * In production each serverless function invocation reuses an existing connection
 * from the pool if available.
 */
let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose
            .connect(MONGODB_URI, {
                dbName: process.env.MONGODB_DB || 'echelon',
                bufferCommands: false,
            })
            .then((m) => m);
    }

    try {
        cached.conn = await cached.promise;
    } catch (err) {
        cached.promise = null;
        throw err;
    }

    return cached.conn;
}

export default dbConnect;
