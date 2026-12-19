import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookOpen, Code2, FileText, FolderGit2, Home, Moon, Search, Sun } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

const desktopLinks = [
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/experience", "Experience"],
  ["/skills", "Skills"],
  ["/blogs", "Writing"],
  ["/contact", "Contact"],
];

const mobileDockLinks = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/projects", label: "Work", icon: FolderGit2 },
  { to: "/skills", label: "Stack", icon: Code2 },
  { to: "/blogs", label: "Notes", icon: BookOpen },
];

const formatIst = () => {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
};

const Navbar = () => {
  const location = useLocation();
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" ? document.documentElement.classList.contains("dark") : true
  );
  const [squashDir, setSquashDir] = useState<"none" | "right" | "left">("none");
  const [istTime, setIstTime] = useState("");
  const squashTimerRef = useRef<number | null>(null);

  // Tab underline glide state
  const navGroupRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useEffect(() => {
    const dark = (localStorage.getItem("theme") ?? "dark") === "dark";
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);

    let timeoutId: number | null = null;
    const scheduleNextMinute = () => {
      setIstTime(formatIst());
      const now = Date.now();
      const msUntilNextMinute = 60_000 - (now % 60_000) + 50;
      timeoutId = window.setTimeout(scheduleNextMinute, msUntilNextMinute);
    };
    scheduleNextMinute();

    return () => {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (squashTimerRef.current !== null) window.clearTimeout(squashTimerRef.current);
    };
  }, []);

  // Measure active desktop link for shared-spring tab glide underline
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const container = navGroupRef.current;
      if (!container) return;
      const activeIdx = desktopLinks.findIndex(([href]) =>
        href === "/" ? location.pathname === "/" : location.pathname.startsWith(href)
      );
      const el = linkRefs.current[activeIdx];
      if (!el) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      setIndicator({
        left: eRect.left - cRect.left,
        width: eRect.width,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [location.pathname]);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    setSquashDir(next ? "right" : "left");
    if (squashTimerRef.current !== null) window.clearTimeout(squashTimerRef.current);
    squashTimerRef.current = window.setTimeout(() => setSquashDir("none"), 220);

    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // ignore storage restrictions
    }
    setIsDark(next);
  };

  const openResume = () => window.dispatchEvent(new Event("open-resume-modal"));
  const openPalette = () => window.dispatchEvent(new Event("open-command-palette"));

  const knobTransformClass = isDark
    ? squashDir === "right"
      ? "translate-x-full scale-x-[1.24] scale-y-[0.82] origin-right"
      : "translate-x-full scale-100"
    : squashDir === "left"
      ? "translate-x-0 scale-x-[1.24] scale-y-[0.82] origin-left"
      : "translate-x-0 scale-100";

  return (
    <>
      <header style={{ viewTransitionName: "site-navbar" }} className="sticky top-0 z-40 w-full pt-0 md:pt-3">
        <nav className="w-full border-b-2 border-[var(--border)] bg-[var(--term-bg)] text-[var(--term-ink)] shadow-[0_3px_0_var(--accent)] md:border-y-2 md:shadow-[0_4px_0_var(--accent)]">
          <div className="layout-shell flex items-center justify-between py-2.5 sm:py-3">
            <div className="flex items-center gap-3">
              <NavLink
                to="/"
                className="font-display inline-flex h-[38px] items-center border-2 border-[#FFF0DC] bg-[var(--term-bg)] px-2.5 text-lg tracking-tight text-[#FFF0DC] shadow-[3px_3px_0_var(--accent)] transition-all duration-[var(--d-fast)] ease-[var(--ease-spring)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#C89B3C] active:translate-x-[1px] active:translate-y-[1px]"
              >
                SK<span className="text-[#C89B3C]">.</span>
              </NavLink>

              {istTime && (
                <span className="hidden items-center gap-2 font-mono text-[11px] tabular-nums text-[var(--term-muted)] sm:inline-flex">
                  <span className="stark-ring" aria-hidden="true" />
                  HYD • {istTime} IST
                </span>
              )}
            </div>

            <div className="hidden items-center gap-5 md:flex">
              {/* Desktop links with shared-spring glide underline */}
              <div ref={navGroupRef} className="relative flex items-center gap-5">
                {desktopLinks.map(([href, label], idx) => (
                  <NavLink
                    key={href}
                    ref={(node) => {
                      linkRefs.current[idx] = node;
                    }}
                    to={href}
                    end={href === "/"}
                    className={({ isActive }) =>
                      `relative z-10 inline-flex min-h-[38px] items-center py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-[var(--d-fast)] hover:text-[#C89B3C] ${
                        isActive ? "text-[#C89B3C]" : "text-[#FFF0DC]"
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}

                {indicator.ready && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1 h-[2px] bg-[#C89B3C]"
                    style={{
                      transform: `translate3d(${indicator.left}px, 0, 0)`,
                      width: `${indicator.width}px`,
                      transition:
                        "transform var(--d-slow) var(--ease-spring), width var(--d-slow) var(--ease-spring)",
                    }}
                  />
                )}
              </div>

              <div className="flex items-center gap-2.5 border-l border-[var(--term-border)] pl-5">
                {/* ⌘K quick jump: no flex gap around hidden Jump span */}
                <button
                  type="button"
                  onClick={openPalette}
                  className="group inline-flex h-[38px] cursor-pointer items-center overflow-hidden border-2 border-[#FFF0DC]/75 bg-[var(--term-surface)] px-2.5 font-mono text-[11px] text-[#FFF0DC] transition-[transform,box-shadow,border-color,color] duration-[var(--d-base)] ease-[var(--ease-spring)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#C89B3C] hover:text-[#C89B3C] hover:shadow-[3px_3px_0_var(--accent)] active:translate-x-[1px] active:translate-y-[1px] active:duration-[var(--d-fast)]"
                  aria-label="Open quick jump"
                >
                  <Search size={13} className="shrink-0" />
                  <span className="max-w-0 overflow-hidden whitespace-nowrap pl-0 opacity-0 transition-[max-width,padding,opacity] duration-[var(--d-base)] ease-[var(--ease-out)] group-hover:max-w-[44px] group-hover:pl-1.5 group-hover:opacity-100">
                    Jump
                  </span>
                  <kbd className="ml-1.5 shrink-0 font-mono text-[11px] text-[var(--term-muted)] group-hover:text-[#C89B3C]">
                    ⌘K
                  </kbd>
                </button>

                {/* Resume / CV button */}
                <button
                  type="button"
                  onClick={openResume}
                  className="inline-flex h-[38px] cursor-pointer items-center border-2 border-[#FFF0DC] bg-[var(--accent)] px-3.5 text-xs font-bold uppercase tracking-wider text-[#FFF0DC] transition-[transform,box-shadow,border-color,background-color] duration-[var(--d-page)] ease-[var(--ease-spring)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#C89B3C] hover:bg-[var(--accent-hover)] hover:shadow-[3px_3px_0_#FFF0DC] active:translate-x-[1px] active:translate-y-[1px] active:duration-[var(--d-fast)]"
                >
                  CV
                </button>

                {/* Theme switch: 72px x 38px 2-col grid with dead-center Sun/Moon & directional squash */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  role="switch"
                  aria-checked={isDark}
                  aria-label="Toggle colour theme"
                  className="relative grid h-[38px] w-[72px] cursor-pointer grid-cols-2 items-center border-2 border-[#FFF0DC]/75 bg-[var(--term-surface)] p-[3px] text-[var(--term-muted)] transition-[border-color,box-shadow] duration-[var(--d-base)] hover:border-[#C89B3C] hover:shadow-[3px_3px_0_var(--accent)]"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] bg-[#C89B3C] transition-transform duration-[var(--d-slow)] ease-[var(--ease-spring)] ${knobTransformClass}`}
                  />
                  <span className="relative z-10 flex h-full w-full items-center justify-center">
                    <Sun
                      size={14}
                      className={`transition-colors duration-[var(--d-fast)] ${
                        !isDark ? "text-[#160607]" : "text-[var(--term-muted)]/70"
                      }`}
                    />
                  </span>
                  <span className="relative z-10 flex h-full w-full items-center justify-center">
                    <Moon
                      size={14}
                      className={`transition-colors duration-[var(--d-fast)] ${
                        isDark ? "text-[#160607]" : "text-[var(--term-muted)]/70"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>

            {/* Mobile controls */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={openPalette}
                className="inline-flex h-[38px] items-center gap-1.5 border-2 border-[#FFF0DC]/75 bg-[var(--term-surface)] px-2.5 font-mono text-[11px] text-[#FFF0DC] active:scale-95"
                aria-label="Open quick jump"
              >
                <Search size={14} />
                <span>Jump</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                role="switch"
                aria-checked={isDark}
                aria-label="Toggle colour theme"
                className="relative grid h-[38px] w-[72px] grid-cols-2 items-center border-2 border-[#FFF0DC]/75 bg-[var(--term-surface)] p-[3px] text-[var(--term-muted)]"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] bg-[#C89B3C] transition-transform duration-[var(--d-slow)] ease-[var(--ease-spring)] ${knobTransformClass}`}
                />
                <span className="relative z-10 flex h-full w-full items-center justify-center">
                  <Sun size={14} className={!isDark ? "text-[#160607]" : "text-[var(--term-muted)]/70"} />
                </span>
                <span className="relative z-10 flex h-full w-full items-center justify-center">
                  <Moon size={14} className={isDark ? "text-[#160607]" : "text-[var(--term-muted)]/70"} />
                </span>
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile bottom dock */}
      <nav
        aria-label="Mobile app navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[var(--border)] bg-[var(--term-bg)]/95 px-2 pt-1.5 text-[#FFF0DC] backdrop-blur-md md:hidden"
        style={{ viewTransitionName: "mobile-dock", paddingBottom: "max(0.45rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {mobileDockLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-1.5 font-mono text-[10px] font-medium transition-transform duration-[var(--d-fast)] active:scale-90 ${
                  isActive ? "text-[#C89B3C]" : "text-[#FFF0DC]/80"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-10 items-center justify-center border ${
                      isActive ? "border-[#C89B3C] bg-[var(--accent)]/40" : "border-transparent"
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={openResume}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 font-mono text-[10px] font-bold text-[#FFF0DC] transition-transform duration-[var(--d-fast)] active:scale-90"
          >
            <span className="flex h-7 w-10 items-center justify-center border border-[#C89B3C] bg-[var(--accent)] text-[#FFF0DC]">
              <FileText size={16} />
            </span>
            <span>CV</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
