"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, UserCircle2, ShieldCheck, LogOut } from "lucide-react";
import type { SessionUser } from "@/lib/types";

interface SiteHeaderProps {
  user: SessionUser | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navItems = [
    { href: "/", label: "Directory" },
    { href: "/profile", label: user ? "My Profile" : "Create Profile" },
    { href: "/for-ai", label: "For AI" },
    ...(user?.role === "ADMIN" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        keepalive: true,
      });
    } catch {
      // Ignore transient network errors if dev server restarted or navigation aborted
    } finally {
      setMobileOpen(false);
      setSigningOut(false);
      router.push("/");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg py-1 pr-2 font-semibold tracking-tight text-ink hover:text-spark transition-colors"
        >
          <img
            src="/logo.png"
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 rounded-xl object-cover shadow-xs"
          />
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight">Buildemics</span>
            <span className="text-[11px] font-medium text-slate-500">
              Student Directory
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/students/")
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-10 items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-lavender text-spark font-semibold ring-1 ring-spark/20"
                        : "text-ink hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Link
                href="/profile"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-chalk px-3 py-1.5 text-sm font-medium text-ink hover:border-spark/40 hover:bg-lavender transition-colors"
              >
                {user.role === "ADMIN" ? (
                  <ShieldCheck className="h-4 w-4 text-spark" aria-hidden="true" />
                ) : (
                  <UserCircle2 className="h-4 w-4 text-spark" aria-hidden="true" />
                )}
                <span className="max-w-[140px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-10 items-center rounded-lg px-3.5 py-2 text-sm font-medium text-ink hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-10 items-center rounded-lg bg-spark px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-deep transition-colors"
              >
                Join directory
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 text-ink hover:bg-slate-100 md:hidden cursor-pointer"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <nav aria-label="Mobile Primary">
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/" || pathname.startsWith("/students/")
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-11 items-center rounded-lg px-3 py-2 text-base font-medium ${
                        active
                          ? "bg-lavender text-spark font-semibold"
                          : "text-ink hover:bg-slate-100"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-ink hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign out ({user.name})</span>
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-100"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center justify-center rounded-lg bg-spark px-4 py-2 text-sm font-semibold text-white hover:bg-deep"
                >
                  Join directory
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
