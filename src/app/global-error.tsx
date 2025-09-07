"use client";

export default function GlobalError({
  error,
  reset,
}: { error: Error & { digest?: string }; reset: () => void }) {
  console.error("GlobalError:", error);
  return (
    <html>
      <body style={{padding:20,fontFamily:"ui-sans-serif,system-ui"}}>
        <h1>Une erreur est survenue</h1>
        <p style={{whiteSpace:"pre-wrap"}}>{String(error?.message || error)}</p>
        {error?.digest && <small>digest: {error.digest}</small>}
        <div style={{marginTop:12}}>
          <button
            onClick={() => reset()}
            style={{padding:"8px 12px",border:"1px solid #ccc",borderRadius:8}}
          >
            Recharger cette page
          </button>
        </div>
      </body>
    </html>
  );
}
