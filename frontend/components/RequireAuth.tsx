"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function RequireAuth({
  children,
  role,
}: {
  children: ReactNode;
  role?: "student" | "teacher";
}) {
  const { userId, role: currentRole, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isReady) return;
    if (!userId) {
      router.replace("/login");
    } else if (role && currentRole !== role) {
      router.replace("/dashboard");
    }
  }, [isReady, userId, currentRole, role, router]);

  if (!isReady || !userId || (role && currentRole !== role)) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <p className="text-white/50">Loading...</p>
      </main>
    );
  }

  return <>{children}</>;
}
