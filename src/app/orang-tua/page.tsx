/**
 * Purpose: Route /orang-tua.
 * Caller: Next.js App Router.
 * Dependencies: ./ParentClient
 * Main Exports: ParentPage
 * Side Effects: none.
 */

import { ParentClient } from "./ParentClient";

export default function ParentPage() {
  return <ParentClient />;
}
