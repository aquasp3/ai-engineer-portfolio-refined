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

const Navbar = () => {
  const location = useLocation();
  const [isDark, setIsDark] = useState(true);
  const [isSquashing, setIsSquashing] = useState(false);
  const [istTime, setIstTime] = useState("");

  // Tab pill glide state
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

    const updateClock = () => {
      try {
        setIstTime(
          new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }).format(new Date())
        );
      } catch {
        setIstTime("");
      }
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Measure active desktop link for tab pill glide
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
    setIsSquashing(true);
    window.setTimeout(() => setIsSquashing(false), 260);
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setIsDark(next);
  };

  const openResume = () => window.dispatchEvent(new Event("open-resume-modal"));

  return (
    <>
      <header className="sticky top-0 z-40 w-full pt-0 md:pt-3">
        <nav className="w-full border-b-2 border-[#23090b] bg-[#160607] text-[#FFF0DC] shadow-[0_3px_0px_#790B13] md:border-y-2 md:shadow-[0_4px_0px_#790B13]">
          <div className="layout-shell flex items-center justify-between py-2.5 sm:py-3">
            <div className="flex items-center gap-3">
              <NavLink
                to="/"
                className="font-display inline-flex items-center border-2 border-[#FFF0DC] bg-[#160607] px-2.5 py-1 text-lg tracking-tight text-[#FFF0DC] shadow-[3px_3px_0px_#790B13] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#C89B3C] active:scale-95"
              >
                SK<span className="text-[#C89B3C]">.</span>
              </NavLink>

              {istTime && (
                <span className="hidden items-center gap-2 font-mono text-[11px] text-[#cbb5b7] sm:inline-flex">
                  <span className="stark-ring" aria-hidden="true" />
                  HYD • {istTime} IST
                </span>
              )}
            </div>

            <div className="hidden items-center gap-5 md:flex">
              {/* Desktop links with Tab Pill Glide indicator */}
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
                      `relative z-10 inline-flex min-h-[40px] items-center py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-150 hover:text-[#C89B3C] ${
                        isActive ? "text-[#C89B3C]" : "text-[#FFF0DC]"
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}

                {/* Sliding elastic underline (leading edge snaps ahead, back catches up) */}
                {indicator.ready && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1 h-[2px] bg-[#C89B3C]"
                    style={{
                      transform: `translateX(${indicator.left}px)`,
                      width: `${indicator.width}px`,
                      transition:
                        "transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 420ms cubic-bezier(0.34, 1.4, 0.64, 1)",
                    }}
                  />
                )}
              </div>

              <div className="flex items-center gap-2.5 border-l border-[#4a2326] pl-5">
                {/* Search expand button */}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
                  className="group inline-flex h-[38px] cursor-pointer items-center gap-1.5 overflow-hidden border border-[#FFF0DC]/60 bg-[#220a0c] px-2.5 font-mono text-[11px] text-[#FFF0DC] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#C89B3C] hover:text-[#C89B3C] hover:shadow-[3px_3px_0px_#790B13] active:scale-95"
                  aria-label="Open quick jump"
                >
                  <Search size={13} className="shrink-0" />
                  <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:max-w-[44px] group-hover:opacity-100">
                    Jump
                  </span>
                  <span className="shrink-0 text-[#cbb5b7] group-hover:text-[#C89B3C]">⌘K</span>
                </button>

                <button
                  type="button"
                  onClick={openResume}
                  className="inline-flex h-[38px] cursor-pointer items-center border-2 border-[#FFF0DC] bg-[#790B13] px-3.5 text-xs font-bold uppercase tracking-wider text-[#FFF0DC] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#C89B3C] hover:bg-[#911019] hover:shadow-[3px_3px_0px_#FFF0DC] active:scale-95"
                >
                  Resume
                </button>

                {/* Toggle squash with Sun / Moon icons inside */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  role="switch"
                  aria-checked={isDark}
                  aria-label="Toggle colour theme"
                  className="relative inline-flex h-[38px] w-[68px] cursor-pointer items-center justify-between border border-[#FFF0DC]/60 bg-[#220a0c] px-1.5 text-[#cbb5b7] transition-colors duration-200 hover:border-[#C89B3C] hover:shadow-[3px_3px_0px_#790B13]"
                >
                  <Sun size={13} className={`relative z-10 transition-colors ${!isDark ? "text-[#160607]" : "text-[#cbb5b7]/60"}`} />
                  <Moon size={13} className={`relative z-10 transition-colors ${isDark ? "text-[#160607]" : "text-[#cbb5b7]/60"}`} />
                  <span
                    aria-hidden="true"
                    className={`absolute top-1 bottom-1 w-[28px] bg-[#C89B3C] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isDark ? "left-[34px]" : "left-[4px]"
                    } ${isSquashing ? "scale-x-[1.28] scale-y-[0.82]" : "scale-x-100 scale-y-100"}`}
                  />
                </button>
              </div>
            </div>

            {/* Mobile controls */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
                className="inline-flex h-[38px] items-center gap-1.5 border border-[#FFF0DC]/60 bg-[#220a0c] px-2.5 font-mono text-[11px] text-[#FFF0DC] active:scale-95"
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
                className="relative inline-flex h-[38px] w-[62px] items-center justify-between border border-[#FFF0DC]/60 bg-[#220a0c] px-1.5 text-[#cbb5b7]"
              >
                <Sun size={12} className={`relative z-10 ${!isDark ? "text-[#160607]" : "text-[#cbb5b7]/60"}`} />
                <Moon size={12} className={`relative z-10 ${isDark ? "text-[#160607]" : "text-[#cbb5b7]/60"}`} />
                <span
                  aria-hidden="true"
                  className={`absolute top-1 bottom-1 w-[25px] bg-[#C89B3C] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isDark ? "left-[31px]" : "left-[4px]"
                  } ${isSquashing ? "scale-x-[1.28] scale-y-[0.82]" : "scale-x-100 scale-y-100"}`}
                />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile bottom dock */}
      <nav
        aria-label="Mobile app navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#23090b] bg-[#160607]/95 px-2 pt-1.5 text-[#FFF0DC] backdrop-blur-md md:hidden"
        style={{ paddingBottom: "max(0.45rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {mobileDockLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-1.5 font-mono text-[10px] font-medium transition-transform duration-150 active:scale-90 ${
                  isActive ? "text-[#C89B3C]" : "text-[#FFF0DC]/80"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-10 items-center justify-center border ${
                      isActive ? "border-[#C89B3C] bg-[#790B13]/40" : "border-transparent"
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
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 font-mono text-[10px] font-bold text-[#FFF0DC] transition-transform duration-150 active:scale-90"
          >
            <span className="flex h-7 w-10 items-center justify-center border border-[#C89B3C] bg-[#790B13] text-[#FFF0DC]">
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
