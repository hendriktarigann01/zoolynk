/**
 * Purpose: Route /daftar — parent signup page.
 * Caller: Next.js App Router.
 * Dependencies: RegisterClient
 * Main Exports: default RegisterPage
 * Side Effects: none.
 */

import { RegisterClient } from "./RegisterClient";

export default function RegisterPage() {
  return <RegisterClient />;
}
