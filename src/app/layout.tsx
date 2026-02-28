import type { Metadata } from 'next';
import { Cinzel, Inter } from 'next/font/google';
import '@/app/globals.css';
import AuthProvider from '@/components/layout/AuthProvider';

const cinzel = Cinzel({
    subsets: ['latin'],
    variable: '--font-cinzel',
    display: 'swap',
    weight: ['400', '600', '700', '900'],
});

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
});

export const metadata: Metadata = {
    title: {
        template: '%s | Echelon',
        default: 'Echelon — Rise Among the Gods',
    },
    description:
        'Echelon is a mythology-themed collegiate event platform where warriors compete in technical, literary, and design trials to ascend the Olympian ladder.',
    keywords: ['echelon', 'fest', 'college event', 'hackathon', 'mythology', 'competition'],
    openGraph: {
        title: 'Echelon — Rise Among the Gods',
        description: 'Join the trials. Forge your legend.',
        type: 'website',
    },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${cinzel.variable} ${inter.variable}`}>
            <body>
                <AuthProvider>{children}</AuthProvider>
            </body>
        </html>
    );
}
