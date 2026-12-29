/**
 * Purpose: Route /play — reads ?region= on the client and renders the play loop.
 * Caller: Next.js App Router.
 * Dependencies: PlayClient, loader
 * Main Exports: PlayPage
 * Side Effects: none.
 */

"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { PlayClient } from "./PlayClient";
import { loadRegions } from "@/lib/content/loader";

function PlayRoute() {
  const params = useSearchParams();
  const regions = loadRegions();
  const regionId = params.get("region") ?? regions[0]?.id ?? "";
  if (!regions.some((region) => region.id === regionId)) {
    return (
      <main className="grid h-full place-items-center p-8">
        <p className="text-lg">Wilayah tidak ditemukan.</p>
      </main>
    );
  }
  return <PlayClient regionId={regionId} />;
}

export default function PlayPage() {
  return (
    <Suspense fallback={<PageLoader label="Menyiapkan petualangan..." />}>
      <PlayRoute />
    </Suspense>
  );
}
