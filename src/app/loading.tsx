/**
 * Purpose: Global Next.js route loading fallback.
 * Caller: Next.js App Router.
 * Dependencies: PageLoader
 * Main Exports: default Loading
 * Side Effects: none.
 */

import { PageLoader } from "@/components/ui/PageLoader";

export default function Loading() {
  return <PageLoader label="Memuat halaman..." />;
}
