import { useEffect, useState } from "react";
import { BookOpen, Code2, FileText, FolderGit2, Home, Moon, Search, Sun } from "lucide-react";
import { NavLink } from "react-router-dom";
import MagneticIcon from "./MagneticIcon";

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
  const [isDark, setIsDark] = useState(true);
  const [istTime, setIstTime] = useState("");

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

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setIsDark(next);
  };

  const openResume = () => window.dispatchEvent(new Event("open-resume-modal"));

  return (
    <>
      <header className="sticky top-0 z-40 w-full pt-0 md:pt-3">
        <nav className="w-full border-b-2 border-[#181818] bg-[#181818] text-[#F4F2EC] shadow-[0_3px_0px_#E12D26] md:border-y-2 md:shadow-[0_4px_0px_#E12D26]">
          <div className="layout-shell flex items-center justify-between py-2.5 sm:py-3">
            <div className="flex items-center gap-3">
              <NavLink
                to="/"
                className="font-display inline-flex items-center border-2 border-[#F4F2EC] bg-[#181818] px-2.5 py-1 text-lg tracking-tight shadow-[3px_3px_0px_#E12D26] transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 active:scale-95"
              >
                SK<span className="text-[#E12D26]">.</span>
              </NavLink>

              {istTime && (
                <span className="hidden items-center gap-1.5 font-mono text-[11px] text-[#9E9C95] sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                  HYD • {istTime} IST
                </span>
              )}
            </div>

            <div className="hidden items-center gap-5 md:flex">
              <div className="flex items-center gap-5">
                {desktopLinks.map(([href, label]) => (
                  <NavLink
                    key={href}
                    to={href}
                    end={href === "/"}
                    className={({ isActive }) =>
                      `group relative inline-flex min-h-[40px] items-center py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-150 hover:text-[#E12D26] ${
                        isActive ? "text-[#E12D26]" : "text-[#F4F2EC]"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{label}</span>
                        {isActive ? (
                          <span className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#E12D26]" />
                        ) : (
                          <span className="absolute bottom-1 left-0 h-[2px] w-0 bg-[#E12D26] transition-all duration-200 group-hover:w-full" />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>

              <div className="flex items-center gap-2.5 border-l border-[#3A3936] pl-5">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
                  className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 border border-[#F4F2EC]/80 bg-[#222222] px-2.5 font-mono text-[11px] text-[#F4F2EC] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#E12D26] hover:text-[#E12D26] hover:shadow-[3px_3px_0px_#E12D26] active:scale-95"
                  aria-label="Open quick jump"
                >
                  <Search size={13} />
                  <span>⌘K</span>
                </button>

                <button
                  type="button"
                  onClick={openResume}
                  className="inline-flex h-[38px] cursor-pointer items-center border-2 border-[#F4F2EC] bg-[#181818] px-3.5 text-xs font-bold uppercase tracking-wider text-[#F4F2EC] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#E12D26] hover:bg-[#E12D26] hover:text-[#181818] hover:shadow-[3px_3px_0px_#F4F2EC] active:scale-95"
                >
                  Resume
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center border border-[#F4F2EC]/80 bg-[#222222] text-[#F4F2EC] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#E12D26] hover:text-[#E12D26] hover:shadow-[3px_3px_0px_#E12D26] active:scale-95"
                  aria-label="Toggle colour theme"
                >
                  <MagneticIcon>{isDark ? <Sun size={15} /> : <Moon size={15} />}</MagneticIcon>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
                className="inline-flex h-[38px] items-center gap-1.5 border border-[#F4F2EC]/70 bg-[#222222] px-2.5 font-mono text-[11px] text-[#F4F2EC] active:scale-95"
                aria-label="Open quick jump"
              >
                <Search size={14} />
                <span>Jump</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-[38px] w-[38px] items-center justify-center border border-[#F4F2EC]/70 bg-[#222222] text-[#F4F2EC] active:scale-95"
                aria-label="Toggle colour theme"
              >
                <MagneticIcon>{isDark ? <Sun size={15} /> : <Moon size={15} />}</MagneticIcon>
              </button>
            </div>
          </div>
        </nav>
      </header>

      <nav
        aria-label="Mobile app navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#181818] bg-[#181818]/95 px-2 pt-1.5 text-[#F4F2EC] backdrop-blur-md md:hidden"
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
                  isActive ? "text-[#E12D26]" : "text-[#F4F2EC]/80"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-10 items-center justify-center border ${
                      isActive ? "border-[#E12D26] bg-[#E12D26]/15" : "border-transparent"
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
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 font-mono text-[10px] font-bold text-[#F4F2EC] transition-transform duration-150 active:scale-90"
          >
            <span className="flex h-7 w-10 items-center justify-center border border-[#E12D26] bg-[#E12D26] text-[#181818]">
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
