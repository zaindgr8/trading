"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, ChevronDown, LogOut, Menu, X } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { DISCLAIMER, type AuthEventRow, type LiveData, type LiveQuote, type ProfileRow } from "./shared";
import { LockedApp, LoginModal } from "./auth";

/** Routes that need a login. Everything else (/, /features, /faq) is public. */
export const GATED_ROUTES = new Set([
  "/analyser",
  "/market-watch",
  "/screener",
  "/board",
  "/sectors",
  "/tape",
  "/digest",
  "/portfolio",
  "/paper",
  "/playbooks",
  "/roadmap",
  "/profile",
]);

interface NavItem {
  href: string;
  label: string;
  gated: boolean;
}

const TOOLS_LINKS: NavItem[] = [
  { href: "/analyser", label: "Analyser", gated: true },
  { href: "/market-watch", label: "Market Watch", gated: true },
  { href: "/screener", label: "Screener", gated: true },
  { href: "/board", label: "Trading Board", gated: true },
  { href: "/tape", label: "Tape", gated: true },
  { href: "/digest", label: "Daily Digest", gated: true },
  { href: "/portfolio", label: "Portfolio", gated: true },
  { href: "/paper", label: "Paper Trading", gated: true },
];

const LEARN_LINKS: NavItem[] = [
  { href: "/sectors", label: "Sectors & KSE-100", gated: true },
  { href: "/playbooks", label: "Playbooks", gated: true },
  { href: "/playbooks#ratios", label: "Ratios Glossary", gated: true },
  { href: "/faq", label: "FAQ", gated: false },
  { href: "/roadmap", label: "Roadmap", gated: true },
];

interface SiteContextValue {
  /** null while either auth check is still running. */
  authed: boolean | null;
  sbUser: User | null;
  profile: ProfileRow | null;
  authEvents: AuthEventRow[];
  live: LiveData | null;
  liveError: string | null;
  liveMap: Map<string, LiveQuote>;
  /** Open the login modal; after a successful login the user lands on `target` (default: /analyser). */
  openLogin: (target?: string) => void;
  /** Gated navigation: logged in -> go to the route; logged out -> open the login modal for it. */
  handleGatedClick: (e: React.MouseEvent, target: string) => void;
  logOut: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteShell");
  return ctx;
}

/** Renders children only for logged-in users; otherwise the locked-app prompt. */
export function RequireAuth({ target, children }: { target: string; children: React.ReactNode }) {
  const { authed, openLogin } = useSite();
  if (authed === null) {
    return <p className="py-10 text-center text-sm text-stone-500">Checking access…</p>;
  }
  if (!authed) {
    return <LockedApp onLogIn={() => openLogin(target)} />;
  }
  return <>{children}</>;
}

function NavDropdown({ label, items }: { label: string; items: NavItem[] }) {
  const { authed, openLogin } = useSite();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);

  const active = items.some((i) => pathname === i.href.split("#")[0]);

  const onItemClick = (e: React.MouseEvent, item: NavItem) => {
    setOpen(false);
    if (item.gated && !authed) {
      e.preventDefault();
      openLogin(item.href);
    }
  };

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1 rounded px-1.5 py-1 text-sm font-medium hover:text-emerald-800 ${
          active ? "text-emerald-800" : "text-stone-600"
        }`}
      >
        {label}
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          strokeWidth={1.5}
          aria-hidden
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full z-30 mt-2 w-56 rounded-xl border border-stone-200 bg-stone-50 p-1.5 shadow-[0_8px_24px_rgba(23,19,16,0.08)]"
        >
          {items.map((item) => {
            const itemActive = pathname === item.href.split("#")[0];
            return (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                aria-current={itemActive ? "page" : undefined}
                onClick={(e) => onItemClick(e, item)}
                className={`block rounded-lg px-3 py-2 text-sm ${
                  itemActive
                    ? "bg-stone-100 font-medium text-emerald-800"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MobileGroup({
  label,
  items,
  open,
  onToggle,
  onNavigate,
}: {
  label: string;
  items: NavItem[];
  open: boolean;
  onToggle: () => void;
  onNavigate: (item: NavItem) => (e: React.MouseEvent) => void;
}) {
  const pathname = usePathname();
  const active = items.some((i) => pathname === i.href.split("#")[0]);
  return (
    <div className="border-b border-stone-100 last:border-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={`flex w-full items-center justify-between py-2.5 text-sm font-medium ${
          active ? "text-emerald-800" : "text-stone-700"
        }`}
      >
        {label}
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          strokeWidth={1.5}
          aria-hidden
        />
      </button>
      {open && (
        <div className="pb-2 pl-3">
          {items.map((item) => {
            const itemActive = pathname === item.href.split("#")[0];
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={itemActive ? "page" : undefined}
                onClick={onNavigate(item)}
                className={`block rounded-lg px-2 py-2 text-sm ${
                  itemActive ? "font-medium text-emerald-800" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [live, setLive] = useState<LiveData | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  // Two ways in: a Supabase email account (the login now — anyone can
  // sign up) or the hidden owner fallback (static username/password,
  // /api/access cookie). Either one unlocks the app sections.
  const [sbUser, setSbUser] = useState<User | null>(null);
  const [sbChecked, setSbChecked] = useState(false);
  const [staticAuthed, setStaticAuthed] = useState<boolean | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [authEvents, setAuthEvents] = useState<AuthEventRow[]>([]);
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [mobileLearnOpen, setMobileLearnOpen] = useState(false);

  // null while either auth check is still running — pages show
  // "Checking access…" until both have resolved.
  const authResolved = sbChecked && staticAuthed !== null;
  const authed: boolean | null = authResolved ? sbUser !== null || staticAuthed === true : null;

  const openLogin = useCallback((target?: string) => {
    setPendingTarget(target ?? "/analyser");
    setLoginOpen(true);
  }, []);

  const handleGatedClick = useCallback(
    (e: React.MouseEvent, target: string) => {
      e.preventDefault();
      if (authed) {
        router.push(target);
      } else {
        openLogin(target);
      }
    },
    [authed, openLogin, router],
  );

  // After auth resolves (or the route changes) with a hash in the URL,
  // scroll to it — the element only exists once the gated page renders.
  useEffect(() => {
    if (!authed) return;
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const tryScroll = (attempts: number) => {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else if (attempts > 0) {
        setTimeout(() => tryScroll(attempts - 1), 80);
      }
    };
    tryScroll(12);
  }, [authed, pathname]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/access")
      .then((r) => r.json())
      .then((d: { authed?: boolean }) => {
        if (!cancelled) setStaticAuthed(!!d.authed);
      })
      .catch(() => {
        if (!cancelled) setStaticAuthed(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Supabase session: restore on load, then follow auth changes.
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      // Defer out of the effect body (lint: no synchronous setState in effects).
      setTimeout(() => setSbChecked(true), 0);
      return;
    }
    let cancelled = false;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!cancelled) setSbUser(data.user);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setSbChecked(true);
      });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!cancelled) setSbUser(session?.user ?? null);
    });
    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load the signed-in user's profile + recent sign-in history for the
  // profile view (their own rows only, enforced by RLS).
  useEffect(() => {
    if (!sbUser) {
      // Defer out of the effect body (lint: no synchronous setState in effects).
      setTimeout(() => {
        setProfile(null);
        setAuthEvents([]);
      }, 0);
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", sbUser.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setProfile((data as ProfileRow | null) ?? null);
      });
    supabase
      .from("auth_events")
      .select("id, event, email, created_at")
      .eq("user_id", sbUser.id)
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => {
        if (!cancelled) setAuthEvents((data as AuthEventRow[] | null) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [sbUser]);

  const refreshAuth = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      setSbUser(data.user);
      setSbChecked(true);
    }
    try {
      const d = await (await fetch("/api/access")).json();
      setStaticAuthed(!!d.authed);
    } catch {
      setStaticAuthed(false);
    }
  };

  const logOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut().catch(() => {});
    await fetch("/api/access", { method: "DELETE" }).catch(() => {});
    setSbUser(null);
    setStaticAuthed(false);
    setProfile(null);
    setAuthEvents([]);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/live")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d: LiveData) => {
        if (!cancelled) setLive(d);
      })
      .catch((e: Error) => {
        if (!cancelled) setLiveError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const liveMap = useMemo(
    () => new Map((live?.quotes ?? []).map((q) => [q.symbol, q])),
    [live],
  );

  // Close the mobile menu on navigation.
  useEffect(() => {
    // Defer out of the effect body (lint: no synchronous setState in effects).
    const t = setTimeout(() => setMobileOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleLoginSuccess = () => {
    setLoginOpen(false);
    void refreshAuth();
    // Land the user where they were trying to go (default: analyser).
    const target = pendingTarget ?? "/analyser";
    setPendingTarget(null);
    router.push(target);
  };

  const onMobileItemClick = (item: NavItem) => (e: React.MouseEvent) => {
    setMobileOpen(false);
    if (item.gated && !authed) {
      e.preventDefault();
      openLogin(item.href);
    }
  };

  const ctx: SiteContextValue = {
    authed,
    sbUser,
    profile,
    authEvents,
    live,
    liveError,
    liveMap,
    openLogin,
    handleGatedClick,
    logOut,
  };

  return (
    <SiteContext.Provider value={ctx}>
      <div className="min-h-full bg-stone-100 text-stone-900">
        <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-7xl flex-nowrap items-center gap-2 px-4 sm:gap-3">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-base font-semibold sm:text-lg">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-sm font-semibold text-white">
                P
              </span>
              <span className="hidden whitespace-nowrap min-[420px]:inline">PSX Copilot</span>
            </Link>
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 md:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden />
              )}
            </button>
            <nav
              className="hidden min-w-0 flex-1 flex-nowrap items-center gap-x-1 text-sm font-medium whitespace-nowrap md:flex"
              aria-label="Sections"
            >
              <NavDropdown label="Tools" items={TOOLS_LINKS} />
              <NavDropdown label="Learn" items={LEARN_LINKS} />
              <Link
                href="/features"
                aria-current={pathname === "/features" ? "page" : undefined}
                className={`shrink-0 rounded px-1.5 py-1 hover:text-emerald-800 ${
                  pathname === "/features" ? "text-emerald-800" : "text-stone-600"
                }`}
              >
                Features
              </Link>
            </nav>
            {authed ? (
              <span className="ml-auto flex shrink-0 items-center gap-2">
                {sbUser && (
                  <Link
                    href="/profile"
                    title={sbUser.email ?? ""}
                    className="hidden max-w-36 truncate text-xs font-semibold text-stone-600 hover:text-emerald-800 md:inline"
                  >
                    {profile?.full_name ?? sbUser.email ?? "My account"}
                  </Link>
                )}
                <Link
                  href="/analyser"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-800 px-3 text-xs font-medium text-white hover:bg-emerald-900 sm:h-10 sm:px-4 sm:text-sm"
                >
                  Open analyser
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                </Link>
                <button
                  onClick={logOut}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-300 px-3 text-xs font-medium text-stone-700 hover:border-stone-900 sm:h-10 sm:px-4 sm:text-sm"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  Log out
                </button>
              </span>
            ) : (
              <span className="ml-auto flex shrink-0 items-center gap-2">
                <button
                  onClick={() => openLogin()}
                  className="shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-sm font-medium text-stone-600 hover:text-emerald-800"
                >
                  Log in
                </button>
                <a
                  href="/analyser"
                  onClick={(e) => handleGatedClick(e, "/analyser")}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-800 px-3 text-xs font-medium text-white hover:bg-emerald-900 sm:h-10 sm:px-4 sm:text-sm"
                >
                  Analyse a ticker
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                </a>
              </span>
            )}
          </div>
          {mobileOpen && (
            <div className="border-t border-stone-200/80 px-4 py-2 md:hidden">
              <Link
                href="/features"
                aria-current={pathname === "/features" ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={`block border-b border-stone-100 py-2.5 text-sm font-medium ${
                  pathname === "/features" ? "text-emerald-800" : "text-stone-700"
                }`}
              >
                Features
              </Link>
              <MobileGroup
                label="Tools"
                items={TOOLS_LINKS}
                open={mobileToolsOpen}
                onToggle={() => setMobileToolsOpen((o) => !o)}
                onNavigate={onMobileItemClick}
              />
              <MobileGroup
                label="Learn"
                items={LEARN_LINKS}
                open={mobileLearnOpen}
                onToggle={() => setMobileLearnOpen((o) => !o)}
                onNavigate={onMobileItemClick}
              />
            </div>
          )}
        </header>

        <main id="top" className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-10">
          {children}
          <footer className="rounded-2xl border border-stone-200/80 bg-stone-50 p-5 text-xs leading-relaxed text-stone-500 sm:p-6">
            <div className="grid gap-6 sm:grid-cols-[1.5fr_1fr_1fr]">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-800 text-xs font-semibold text-white">
                    P
                  </span>
                  PSX Copilot
                </p>
                <p className="mt-2">Research, not advice.</p>
              </div>
              <div>
                <p className="font-medium text-stone-700">Tools</p>
                <ul className="mt-2 space-y-1.5">
                  {TOOLS_LINKS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) => {
                          if (item.gated && !authed) {
                            e.preventDefault();
                            openLogin(item.href);
                          }
                        }}
                        className="hover:text-emerald-800"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-medium text-stone-700">Learn</p>
                <ul className="mt-2 space-y-1.5">
                  {LEARN_LINKS.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        onClick={(e) => {
                          if (item.gated && !authed) {
                            e.preventDefault();
                            openLogin(item.href);
                          }
                        }}
                        className="hover:text-emerald-800"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-5 border-t border-stone-200/80 pt-4">
              <p>
                <span className="font-medium text-stone-700">Data &amp; honesty notes.</span> Live quotes: PSX Lens
                (api.psxlens.com), source data PSX — delayed, published after the 15:30 PKT close, not real-time
                ticks; no official public PSX API exists. Market Watch, Screener, Board, Sectors and KSE-100 data:
                PSX Data Portal (dps.psx.com.pk) — near-real-time during the session, 5-min cache, not tick-level
                real-time; DPS has no official public API and the data is not presented as licensed or official. UIN / FIPI-LIPI: NCCPL daily files, 13 Nov–10 Dec 2026 (20
                trading days), via BMA Research; FIPI cumulatives FinHisaab / NCCPL, 10 Dec 2026; KseAlert 10 Dec UIN %
                verified against NCCPL within 0.5pp. Technical levels: AKD Technical Daily 02-12-26. System content: the 12-phase PSX system
                learned from Mehwish NDU Botim&apos;s audio lessons via Google AI Studio, and the 6-tab CSV Zain
                pasted on 1 Dec 2026. {DISCLAIMER}
              </p>
              <p className="mt-2">
                PSX Copilot · DevMate · Built Dec 2026. Market data is licensed by PSX — get a licence
                (marketdatarequest@psx.com.pk) before commercial use.
              </p>
              <p className="mt-2">
                Design refined with unslop by{" "}
                <a className="font-medium text-stone-700 underline" href="https://x.com/heydamir" target="_blank" rel="noreferrer">
                  @heydamir
                </a>{" "}
                (CC BY 4.0).
              </p>
            </div>
          </footer>
        </main>
        {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} onSuccess={handleLoginSuccess} />}
      </div>
    </SiteContext.Provider>
  );
}
