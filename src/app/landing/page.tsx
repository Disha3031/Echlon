export default function LandingPage() {
    return (
        <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
                <h1 className="text-gradient" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3rem,8vw,6rem)', marginBottom: '1rem' }}>
                    ECHELON
                </h1>
                <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)', marginBottom: '2rem' }}>
                    Rise Among the Gods — Coming Soon
                </p>
                <div className="gold-divider" />
            </div>
        </main>
    );
}
