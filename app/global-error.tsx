'use client';

/**
 * The last resort: an error thrown by the root layout itself, before the
 * header, fonts or Tailwind's globals are in the tree.
 *
 * It therefore renders its own `html` and `body` and carries its own inline
 * styling — none of the brand tokens are guaranteed to exist at this point.
 * `app/error.tsx` handles everything below the layout and looks like the site.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-IN">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#12100E',
          color: '#F7F4EE',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        <main>
          <p style={{ letterSpacing: '0.2em', fontSize: '0.75rem', color: '#C08A2E' }}>AL-JOOZ</p>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 400, margin: '1.25rem 0 0' }}>
            The site failed to load
          </h1>
          <p style={{ maxWidth: '28rem', margin: '1rem auto 0', lineHeight: 1.6, opacity: 0.75 }}>
            Something broke before the page could be built. Reloading usually fixes it.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: '2rem',
              padding: '0.9rem 2rem',
              border: '1px solid rgba(247,244,238,0.4)',
              background: 'transparent',
              color: '#F7F4EE',
              font: 'inherit',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            Reload
          </button>
          {error.digest ? (
            <p style={{ marginTop: '2.5rem', fontSize: '0.75rem', opacity: 0.5 }}>
              Reference {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
