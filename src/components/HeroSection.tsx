import { useEffect, useRef, useState } from "react";
import { ArrowDown, Download, ExternalLink, FileText, Github, Linkedin, Mail, X } from "lucide-react";
import { CONTACT_INFO } from "@/data/commands.data";
import { expSmooth, pointerState, subscribeFrame } from "@/lib/motionEngine";
import Terminal, { type BotState } from "@/components/Terminal";

const ResumeModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ink-box animate-sheet-up flex h-[90svh] w-full max-w-4xl flex-col bg-[#0e0e0e] text-[#F4F2EC] shadow-[0_-6px_0px_#e32b2b] sm:h-[88svh] sm:shadow-[6px_6px_0px_#e32b2b]"
      >
        <div className="mx-auto mt-2 h-1 w-10 bg-[#5C5B57] sm:hidden" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#3A3936] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="inline-block h-2.5 w-2.5 bg-[#e32b2b]" />
            <span className="text-[#e32b2b]">sathvik@portfolio:~/resume.pdf</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={CONTACT_INFO.resume}
              download="Sathvik-Konduri-Resume.pdf"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#e32b2b] bg-[#e32b2b] px-3 font-mono text-xs font-bold text-[#0e0e0e] transition-transform duration-150 active:scale-95"
            >
              <Download size={13} /> Download
            </a>
            <a
              href={CONTACT_INFO.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#F4F2EC] px-3 font-mono text-xs text-[#F4F2EC] transition-colors hover:border-[#e32b2b] hover:text-[#e32b2b]"
            >
              <ExternalLink size={13} /> New Tab
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 border border-[#5C5B57] px-2.5 font-mono text-xs text-[#F4F2EC] transition-colors hover:border-[#e32b2b] hover:text-[#e32b2b]"
            >
              <X size={14} /> ESC
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[#181818]">
          <object data={`${CONTACT_INFO.resume}#view=FitH&toolbar=0`} type="application/pdf" className="h-full w-full">
            <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center font-mono text-xs text-[#F4F2EC]">
              <p>Tap below to view or download the PDF on mobile.</p>
              <a
                href={CONTACT_INFO.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#e32b2b] bg-[#e32b2b] px-5 py-2.5 font-bold text-[#0e0e0e]"
              >
                <ExternalLink size={14} /> Open Resume PDF
              </a>
            </div>
          </object>
        </div>
      </div>
    </div>
  );
};

const DeveloperCharacter = ({
  state,
  onPoke,
  onProximityChange,
}: {
  state: BotState;
  onPoke?: () => void;
  onProximityChange?: (near: boolean) => void;
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const pupilRef = useRef<SVGGElement>(null);
  const cachedRect = useRef({ cx: 0, cy: 0 });
  const nearRef = useRef(false);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [squashed, setSquashed] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;

    const updateRect = () => {
      const r = root.getBoundingClientRect();
      cachedRect.current.cx = r.left + r.width * 0.5;
      cachedRect.current.cy = r.top + r.height * 0.5;
    };
    updateRect();
    window.addEventListener("resize", updateRect, { passive: true });
    window.addEventListener("scroll", updateRect, { passive: true });

    let lookX = 0;
    let lookY = 0;
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;

    const unsubscribe = subscribeFrame((dt) => {
      let targetX = 0;
      let targetY = 0;
      let targetTilt = 0;

      if (pointerState.active && !pointerState.isTouch) {
        const dx = pointerState.x - cachedRect.current.cx;
        const dy = pointerState.y - cachedRect.current.cy;
        const dist = Math.hypot(dx, dy);

        const isNear = dist < 170;
        if (isNear !== nearRef.current) {
          nearRef.current = isNear;
          onProximityChange?.(isNear);
        }

        const normX = Math.max(-1, Math.min(1, dx / 360));
        const normY = Math.max(-1, Math.min(1, dy / 280));
        targetX = normX * 4.5;
        targetY = normY * 3.5;
        targetTilt = normX * 6;
      } else if (state === "thinking") {
        targetX = 3.5;
        targetY = -2.5;
        targetTilt = -4;
      }

      const targetScaleX = squashed ? 1.24 : 1;
      const targetScaleY = squashed ? 0.78 : 1;

      lookX = expSmooth(lookX, targetX, 20, dt);
      lookY = expSmooth(lookY, targetY, 20, dt);
      tilt = expSmooth(tilt, targetTilt, 16, dt);
      scaleX = expSmooth(scaleX, targetScaleX, 26, dt);
      scaleY = expSmooth(scaleY, targetScaleY, 26, dt);

      if (pupilRef.current) {
        pupilRef.current.style.transform = `translate3d(${lookX.toFixed(2)}px, ${lookY.toFixed(2)}px, 0)`;
      }
      if (headRef.current) {
        headRef.current.style.transform = `rotate(${tilt.toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
      }
    });

    return () => {
      unsubscribe();
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect);
    };
  }, [reduced, state, squashed, onProximityChange]);

  const isBusy = state === "thinking" || state === "routing";
  const isSleepy = state === "sleepy";
  const coreColor =
    state === "happy" || state === "listening" || state === "active"
      ? "#22C55E"
      : isSleepy
        ? "#6B6A65"
        : "#e32b2b";

  const triggerPoke = () => {
    onPoke?.();
    if (reduced) return;
    setSquashed(true);
    window.setTimeout(() => setSquashed(false), 180);
  };

  return (
    <div
      ref={rootRef}
      onClick={triggerPoke}
      role="button"
      tabIndex={0}
      aria-label="Interactive AI core avatar"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerPoke();
        }
      }}
      className="flex cursor-pointer select-none items-center gap-2.5"
    >
      <span className="inline-flex items-center gap-1.5 border border-[#3a3936] bg-[#141413] px-2 py-0.5 font-mono text-[10px] text-[#F4F2EC]">
        <span
          className={`inline-block h-1.5 w-1.5 rounded-full ${isBusy || state === "listening" ? "animate-ping" : ""}`}
          style={{ backgroundColor: coreColor }}
        />
        <span>{state}</span>
      </span>

      <div className="relative h-8 w-8 shrink-0 border border-[#F4F2EC]/80 bg-[#141413] p-0.5 shadow-[2px_2px_0px_#e32b2b]">
        <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
          <g ref={headRef} style={{ transformOrigin: "32px 32px" }}>
            <polygon
              points="16,8 48,8 56,16 56,48 48,56 16,56 8,48 8,16"
              fill="#1c1c1a"
              stroke="#F4F2EC"
              strokeWidth="3.5"
            />
            <rect x="14" y="18" width="36" height="24" rx="3" fill="#0e0e0e" />

            <g ref={pupilRef}>
              {isSleepy ? (
                <line x1="21" y1="30" x2="43" y2="30" stroke={coreColor} strokeWidth="3.5" strokeLinecap="round" />
              ) : state === "happy" ? (
                <path
                  d="M21 33L32 23L43 33"
                  fill="none"
                  stroke={coreColor}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : state === "confused" ? (
                <text
                  x="32"
                  y="36"
                  textAnchor="middle"
                  fill="#e32b2b"
                  fontFamily="monospace"
                  fontWeight="bold"
                  fontSize="18"
                >
                  ?
                </text>
              ) : (
                <>
                  <circle cx="32" cy="30" r={isBusy ? 9 : 7.5} fill="none" stroke={coreColor} strokeWidth="2.5" />
                  <circle cx="32" cy="30" r={isBusy ? 4.5 : 3.5} fill={coreColor} />
                  <circle cx="34.5" cy="27.5" r="1.5" fill="#FAF9F5" />
                </>
              )}
            </g>

            <rect x="20" y="47" width="24" height="3" fill={coreColor} />
          </g>
        </svg>
      </div>
    </div>
  );
};

const HeroSection = () => {
  const triggerResume = () => window.dispatchEvent(new Event("open-resume-modal"));

  return (
    <section
      style={{ contain: "layout paint style" }}
      className="layout-shell relative flex min-h-[calc(100svh-76px)] flex-col justify-center py-6 sm:py-10"
    >
      <style>{`
        @keyframes heroRise {
          0% { opacity: 0; transform: translate3d(0, 14px, 0); }
          100% { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .hero-stagger {
          opacity: 0;
          animation: heroRise 420ms cubic-bezier(0.22, 1, 0.36, 1) var(--stagger-delay, 0ms) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-stagger { opacity: 1; animation: none; }
        }
      `}</style>

      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-8">
        <div>
          <div
            style={{ "--stagger-delay": "0ms" } as React.CSSProperties}
            className="hero-stagger inline-flex items-center gap-2 border-2 border-[var(--ink)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider shadow-[2px_2px_0px_#e32b2b]"
          >
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
            <span>OPEN TO AI/ML ROLES // HYDERABAD, IN</span>
          </div>

          <h1 className="font-display mt-4 select-none text-[clamp(2.75rem,12.5vw,4.25rem)] leading-[0.94] lg:text-[clamp(3.75rem,6.4vw,5.75rem)]">
            <span style={{ "--stagger-delay": "65ms" } as React.CSSProperties} className="hero-stagger inline-block">
              Sathvik
            </span>
            <br />
            <span
              style={{ "--stagger-delay": "130ms" } as React.CSSProperties}
              className="hero-stagger inline-block text-[#e32b2b]"
            >
              Konduri.
            </span>
          </h1>

          <p
            style={{ "--stagger-delay": "195ms" } as React.CSSProperties}
            className="hero-stagger mt-4 max-w-[52ch] text-base leading-7 text-[var(--muted-ink)] sm:text-lg sm:leading-8"
          >
            I build AI systems that are fast, measurable and shipped: RAG, vision and speech, benchmarked before launch.
          </p>

          <div
            style={{ "--stagger-delay": "260ms" } as React.CSSProperties}
            className="hero-stagger mt-4 grid max-w-[460px] grid-cols-3 border-2 border-[var(--ink)] bg-[var(--surface)] shadow-[3px_3px_0px_var(--ink)]"
          >
            <div className="border-r-2 border-[var(--ink)] px-3 py-2">
              <div className="font-mono text-xs font-bold text-[#e32b2b] sm:text-sm">0.906</div>
              <div className="font-mono text-[10px] text-[var(--muted-ink)]">Top-3 RAG</div>
            </div>
            <div className="border-r-2 border-[var(--ink)] px-3 py-2">
              <div className="font-mono text-xs font-bold text-[#e32b2b] sm:text-sm">60 min</div>
              <div className="font-mono text-[10px] text-[var(--muted-ink)]">ER forecast</div>
            </div>
            <div className="px-3 py-2">
              <div className="font-mono text-xs font-bold text-[#e32b2b] sm:text-sm">EN / TE</div>
              <div className="font-mono text-[10px] text-[var(--muted-ink)]">Neural TTS</div>
            </div>
          </div>

          <div
            style={{ "--stagger-delay": "325ms" } as React.CSSProperties}
            className="hero-stagger mt-5 flex flex-wrap items-center gap-3"
          >
            <button type="button" onClick={triggerResume} className="ink-btn-primary cursor-pointer px-5">
              <FileText size={16} /> Resume
            </button>
            <a
              href={CONTACT_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="ink-btn-secondary w-[44px] px-0"
            >
              <Github size={17} />
            </a>
            <a
              href={CONTACT_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="ink-btn-secondary w-[44px] px-0"
            >
              <Linkedin size={17} />
            </a>
            <a href={CONTACT_INFO.mailto} aria-label="Send email" className="ink-btn-secondary w-[44px] px-0">
              <Mail size={17} />
            </a>
          </div>
        </div>

        <div style={{ "--stagger-delay": "220ms" } as React.CSSProperties} className="hero-stagger min-w-0">
          <Terminal onOpenResume={triggerResume} />
        </div>
      </div>

      <div className="mt-6 flex justify-center lg:mt-8">
        <a
          href="#featured"
          onClick={(e) => {
            if (!document.getElementById("featured")) {
              e.preventDefault();
              window.scrollBy({ top: window.innerHeight * 0.85, behavior: "smooth" });
            }
          }}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[var(--muted-ink)] transition-colors hover:text-[#e32b2b]"
        >
          <span>scroll</span>
          <ArrowDown size={13} />
        </a>
      </div>
    </section>
  );
};

export { DeveloperCharacter, ResumeModal };
export default HeroSection;
