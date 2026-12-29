/**
 * Purpose: Lightweight branded loading indicator so hydration and route transitions never render a blank screen.
 * Caller: loading.tsx, Suspense fallbacks, HomeClient, KoleksiClient, ParentClient, PlayClient.
 * Dependencies: react
 * Main Exports: PageLoader
 * Side Effects: none.
 */

interface PageLoaderProps {
  label?: string;
}

export function PageLoader({ label = "Memuat Zoolynk..." }: PageLoaderProps) {
  return (
    <main className="grid h-full min-h-[50vh] w-full place-items-center p-6">
      <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-ink bg-white px-6 py-5 shadow-[0_6px_0_0_var(--color-ink)]">
        <div
          className="h-9 w-9 animate-spin rounded-full border-4 border-sea/25 border-t-sea"
          aria-hidden="true"
        />
        <p className="text-sm font-extrabold text-deep">{label}</p>
      </div>
    </main>
  );
}
