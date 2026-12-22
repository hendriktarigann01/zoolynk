/**
 * Purpose: Route /koleksi.
 * Caller: Next.js App Router.
 * Dependencies: ./KoleksiClient
 * Main Exports: KoleksiPage
 * Side Effects: none.
 */

import { KoleksiClient } from "./KoleksiClient";

export default function KoleksiPage() {
  return <KoleksiClient />;
}
