/**
 * Purpose: Landing — one action, pick age, go play (PRD §4, minimal text).
 * Caller: Next.js App Router.
 * Dependencies: client component
 * Main Exports: HomePage
 * Side Effects: none.
 */

import { HomeClient } from "./HomeClient";

export default function HomePage() {
  return <HomeClient />;
}
