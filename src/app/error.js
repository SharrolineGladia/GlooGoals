'use client';

export default function ErrorPage({ reset }) {
  return (
    <main style={{ maxWidth: '30rem', margin: '0 auto', padding: '18vh 1.5rem', textAlign: 'center' }}>
      <h1>Something went wrong</h1>
      <p>The page could not load. Check your connection and try again.</p>
      <button type="button" onClick={() => reset()}>Try again</button>
    </main>
  );
}
