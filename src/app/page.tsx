import { redirect } from 'next/navigation';

/**
 * Root page — immediately redirects to the Storyline intro.
 * The actual "/" content lives in src/app/storyline (to be built in Phase 5).
 * For now, redirect to /landing so the app is navigable during development.
 */
export default function RootPage() {
    redirect('/landing');
}
