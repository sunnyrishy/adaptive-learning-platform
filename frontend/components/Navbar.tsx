"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const { userId, role, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/") return <LandingNav />;

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-border-soft bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Adapt<span className="gradient-text">IQ</span>
        </Link>
        <div className="flex items-center gap-6 text-sm text-foreground/70">
          {userId && (
            <>
              <Link href="/dashboard" className="hover:text-foreground transition-colors">
                Dashboard
              </Link>
              <Link href="/progress" className="hover:text-foreground transition-colors">
                Progress
              </Link>
              {role === "teacher" && (
                <Link href="/teacher" className="hover:text-foreground transition-colors">
                  Class overview
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="rounded-full border border-border-soft px-4 py-1.5 hover:border-accent-violet hover:text-foreground transition-colors"
              >
                Log out
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function LandingNav() {
  return (
    <nav className="absolute top-0 z-40 w-full">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="text-lg font-semibold tracking-tight text-white">
          Adapt<span className="gradient-text">IQ</span>
        </Link>
        <div className="hidden items-center gap-8 text-sm text-white/70 sm:flex">
          <a href="#how-it-works" className="hover:text-white transition-colors">
            How it works
          </a>
          <a href="#skills" className="hover:text-white transition-colors">
            Skills
          </a>
          <Link href="/login" className="hover:text-white transition-colors">
            Log in
          </Link>
        </div>
        <Link
          href="/register"
          className="btn-glow rounded-full bg-gradient-to-r from-accent-violet to-accent-fuchsia px-5 py-2 text-sm font-medium text-white"
        >
          Get started
        </Link>
      </div>
    </nav>
  );
}
