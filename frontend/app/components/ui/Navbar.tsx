"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/app/lib/auth";
import { ThemeToggle } from "./ThemeToggle";
import { PointsBadge } from "./PointsBadge";

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, isLoading } = useAuth();

  const navLinks = [
    { href: "/", label: "Markets" },
    { href: "/leaderboard", label: "Leaderboard" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
          <span className="text-primary">ForecastKE</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === href ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!isLoading && (
            <>
              {user ? (
                <>
                  <PointsBadge points={user.points} />
                  <Link
                    href={`/profile/${user.username}`}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    {user.username}
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/register"
                    className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-border bg-card py-2 md:hidden">
        {navLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`text-sm font-medium ${
              pathname === href ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {label}
          </Link>
        ))}
        {user && (
          <Link
            href={`/profile/${user.username}`}
            className={`text-sm font-medium ${
              pathname === `/profile/${user.username}` ? "text-primary" : "text-muted-foreground"
            }`}
          >
            Profile
          </Link>
        )}
      </nav>
    </header>
  );
}
