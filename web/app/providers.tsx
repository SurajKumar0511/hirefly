"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/lib/auth";

/** Client-side context providers, mounted once in the root layout. */
export default function Providers({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
