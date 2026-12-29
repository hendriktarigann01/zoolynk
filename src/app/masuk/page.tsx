/**
 * Purpose: Route /masuk — parent login page wrapped in Suspense for Next.js 16.5.
 * Caller: Next.js App Router.
 * Dependencies: LoginClient, react
 * Main Exports: default LoginPage
 * Side Effects: none.
 */

import { Suspense } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { LoginClient } from "./LoginClient";

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginClient />
    </Suspense>
  );
}
