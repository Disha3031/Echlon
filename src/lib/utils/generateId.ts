import { customAlphabet } from 'nanoid';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const nanoid = customAlphabet(alphabet, 6);

/**
 * Generates a unique registration ID in the format:
 *   ECH-2026-XXXXXX
 * where XXXXXX is a random alphanumeric string.
 */
export function generateRegistrationId(): string {
    const year = new Date().getFullYear();
    return `ECH-${year}-${nanoid()}`;
}

/**
 * Generates a unique pass ID in the format:
 *   PASS-2026-XXXXXX
 */
export function generatePassId(): string {
    const year = new Date().getFullYear();
    return `PASS-${year}-${nanoid()}`;
}
