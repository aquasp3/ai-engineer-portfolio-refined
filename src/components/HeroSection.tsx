import { useEffect, useId, useRef, useState } from "react";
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

const BUBBLE_TEXT: Record<BotState, string> = {
  sleepy: "zzz... hover or type a command",
  idle: "ready! try `projects` or `stats`",
  active: "eyes locked — click me or type!",
  listening: "listening to prompt...",
  thinking: "querying FAISS index...",
  routing: "opening page...",
  happy: "shipped! check it out",
  confused: "unknown cmd — try `help`",
};

const POKE_LINES = ["+1 xp", "coffee++", "0xCAFE", "shipped!", "ready!"];

const DeveloperCharacter = ({
  state,
  onPoke,
  onProximityChange,
}: {
  state: BotState;
  onPoke?: () => void;
  onProximityChange?: (near: boolean) => void;
}) => {
  const uid = useId().replace(/:/g, "");
  const stageRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const pupilLRef = useRef<SVGCircleElement>(null);
  const pupilRRef = useRef<SVGCircleElement>(null);
  const cachedRect = useRef({ cx: 0, cy: 0 });
  const nearRef = useRef(false);
  const [poking, setPoking] = useState(false);
  const [pokeBadge, setPokeBadge] = useState<string | null>(null);
  const pokeCountRef = useRef(0);

  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const visualState =
    state === "thinking" || state === "routing"
      ? "thinking"
      : state === "sleepy"
        ? "sleepy"
        : state === "active" || state === "listening" || state === "happy"
          ? "active"
          : "idle";

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || reduced) return;

    const updateRect = () => {
      const r = stage.getBoundingClientRect();
      cachedRect.current.cx = r.left + r.width * 0.5;
      cachedRect.current.cy = r.top + r.height * 0.5;
    };
    updateRect();
    window.addEventListener("resize", updateRect, { passive: true });
    window.addEventListener("scroll", updateRect, { passive: true });

    let px = 0;
    let py = 0;
    let hr = 0;

    const unsubscribe = subscribeFrame((dt) => {
      let tx = 0;
      let ty = 0;
      let tr = visualState === "sleepy" ? 4 : 0;

      if (pointerState.active && !pointerState.isTouch) {
        const dx = pointerState.x - cachedRect.current.cx;
        const dy = pointerState.y - cachedRect.current.cy;
        const d = Math.hypot(dx, dy) || 1;

        const isNear = d < 280;
        if (isNear !== nearRef.current) {
          nearRef.current = isNear;
          onProximityChange?.(isNear);
        }

        if (visualState === "thinking") {
          tx = 3;
          ty = -3.5;
          tr = -4;
        } else if (visualState !== "sleepy") {
          const k = Math.min(d / 200, 1);
          tx = (dx / d) * 4.2 * k;
          ty = (dy / d) * 3.5 * k;
          tr = Math.max(-5.5, Math.min(5.5, (dx / d) * 5.5 * k));
        }
      } else if (visualState === "thinking") {
        tx = 3;
        ty = -3.5;
        tr = -4;
      }

      px = expSmooth(px, tx, 15, dt);
      py = expSmooth(py, ty, 15, dt);
      hr = expSmooth(hr, tr, 7, dt);

      const eyeTransform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
      if (pupilLRef.current) pupilLRef.current.style.transform = eyeTransform;
      if (pupilRRef.current) pupilRRef.current.style.transform = eyeTransform;
      if (headRef.current) headRef.current.style.transform = `rotate(${hr.toFixed(2)}deg)`;
    });

    return () => {
      unsubscribe();
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect);
    };
  }, [reduced, visualState, onProximityChange]);

  const handlePoke = () => {
    onPoke?.();
    const label = POKE_LINES[pokeCountRef.current % POKE_LINES.length];
    pokeCountRef.current += 1;
    setPokeBadge(label);
    window.setTimeout(() => setPokeBadge(null), 900);

    if (reduced) return;
    setPoking(false);
    requestAnimationFrame(() => setPoking(true));
    window.setTimeout(() => setPoking(false), 200);
  };

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div ref={stageRef} className="relative w-[154px] shrink-0 select-none sm:w-[168px]">
        <style>{`
          .sk-av .lid { transform-box: fill-box; transform-origin: top; transform: scaleY(0); }
          .sk-av .closed, .sk-av .zz, .sk-av .dots, .sk-av .m-smile, .sk-av .m-flat, .sk-av .m-o { opacity: 0; }
          .sk-av[data-state="sleepy"] .lid { transform: scaleY(1); }
          .sk-av[data-state="sleepy"] .closed,
          .sk-av[data-state="sleepy"] .zz,
          .sk-av[data-state="sleepy"] .m-flat { opacity: 1; }
          .sk-av[data-state="idle"] .m-smile { opacity: 1; }
          .sk-av[data-state="idle"] .lid { animation: skBlink 5s infinite; }
          .sk-av[data-state="active"] .lid { animation: skBlink 3.2s infinite; }
          .sk-av[data-state="active"] .m-o { opacity: 1; }
          .sk-av[data-state="thinking"] .dots,
          .sk-av[data-state="thinking"] .m-flat { opacity: 1; }
          .sk-av[data-state="thinking"] .code { animation: skPulse 0.8s infinite; }
          .sk-av .zz text { animation: skFloat 2.4s ease-in-out infinite; }
          .sk-av .zz text:nth-child(2) { animation-delay: 0.8s; }
          .sk-av .dots circle { animation: skDot 1s infinite; }
          .sk-av .dots circle:nth-child(2) { animation-delay: 0.2s; }
          .sk-av .dots circle:nth-child(3) { animation-delay: 0.4s; }
          .sk-av .breath { animation: skBreathe 3.6s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom; }
          .sk-av .poke { animation: skSquash 0.18s ease-out; }
          .sk-av .glyphs text { animation: skDrift 5s ease-in-out infinite; }
          .sk-av .glyphs text:nth-child(2) { animation-delay: 1s; }
          .sk-av .glyphs text:nth-child(3) { animation-delay: 2s; }
          .sk-av .glyphs text:nth-child(4) { animation-delay: 3s; }
          .sk-av .steam { animation: skSteam 2.4s ease-in-out infinite; }
          @keyframes skBlink { 0%, 94%, 100% { transform: scaleY(0); } 97% { transform: scaleY(1); } }
          @keyframes skFloat { 0%, 100% { transform: translateY(0); opacity: 0.4; } 50% { transform: translateY(-6px); opacity: 1; } }
          @keyframes skDot { 0%, 100% { opacity: 0.2; } 50% { opacity: 1; } }
          @keyframes skBreathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.012); } }
          @keyframes skSquash { 0% { transform: scale(1); } 40% { transform: scale(1.08, 0.92); } 100% { transform: scale(1); } }
          @keyframes skDrift { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
          @keyframes skSteam { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.9; } }
          @keyframes skPulse { 50% { opacity: 0.25; } }
          @keyframes popFloat { 0% { opacity: 1; transform: translate3d(0, 0, 0); } 100% { opacity: 0; transform: translate3d(0, -22px, 0); } }
          .animate-pop-float { animation: popFloat 900ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
          @media (prefers-reduced-motion: reduce) { .sk-av * { animation: none !important; } }
        `}</style>

        {pokeBadge && (
          <span
            aria-hidden="true"
            className="animate-pop-float pointer-events-none absolute -top-2 right-2 z-20 border border-[#e32b2b] bg-[#141413] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#e32b2b]"
          >
            {pokeBadge}
          </span>
        )}

        <svg
          className="sk-av block h-auto w-full cursor-pointer overflow-visible"
          data-state={visualState}
          viewBox="0 0 200 210"
          role="button"
          tabIndex={0}
          onClick={handlePoke}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handlePoke();
            }
          }}
          aria-label="Cartoon avatar of Sathvik, a CS student with headphones, glasses and a laptop. Click to interact."
        >
          <defs>
            <pattern id={`dots-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#474642" />
            </pattern>
            <path id={`bodyS-${uid}`} d="M28 207 C28 162 60 148 100 148 C140 148 172 162 172 207 Z" />
            <rect id={`headS-${uid}`} x="58" y="50" width="84" height="92" rx="34" />
            <clipPath id={`eyeL-${uid}`}>
              <rect x="69" y="93" width="24" height="21" rx="7" />
            </clipPath>
            <clipPath id={`eyeR-${uid}`}>
              <rect x="107" y="93" width="24" height="21" rx="7" />
            </clipPath>
          </defs>

          <circle cx="100" cy="112" r="94" fill={`url(#dots-${uid})`} stroke="#474642" strokeWidth="2" strokeDasharray="4 6" />

          <g className="glyphs" fontFamily="ui-monospace,Menlo,monospace" fontWeight="700" fill="#e32b2b">
            <text x="4" y="74" fontSize="14">{`{ }`}</text>
            <text x="168" y="98" fontSize="13" fill="#8a8a8a">0x</text>
            <text x="4" y="140" fontSize="14" fill="#8a8a8a">λ</text>
            <text x="178" y="150" fontSize="14">;</text>
          </g>

          <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <g className={poking ? "poke" : "breath"}>
              {/* hard offset shadow */}
              <use href={`#bodyS-${uid}`} fill="#e32b2b" transform="translate(5 5)" />
              <use href={`#headS-${uid}`} fill="#e32b2b" transform="translate(5 5)" />

              {/* hoodie */}
              <use href={`#bodyS-${uid}`} fill="#1c1c1c" stroke="#f2efe9" strokeWidth="3" strokeLinejoin="round" />
              <path d="M72 150 C78 168 122 168 128 150" fill="none" stroke="#f2efe9" strokeWidth="3" strokeLinecap="round" />
              <path d="M88 160 V178 M112 160 V178" stroke="#e32b2b" strokeWidth="3" strokeLinecap="round" />

              {/* head group (tilts) */}
              <g ref={headRef} style={{ transformOrigin: "100px 140px" }}>
                <path
                  d="M46 112 C34 54 66 22 100 22 C134 22 166 54 154 112 C150 134 140 146 100 150 C60 146 50 134 46 112 Z"
                  fill="#e32b2b"
                  transform="translate(5 5)"
                />
                <path
                  d="M46 112 C34 54 66 22 100 22 C134 22 166 54 154 112 C150 134 140 146 100 150 C60 146 50 134 46 112 Z"
                  fill="#1c1c1c"
                  stroke="#f2efe9"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <use href={`#headS-${uid}`} fill="#e3a97c" stroke="#f2efe9" strokeWidth="3" />

                {/* hair */}
                <path
                  d="M58 92 C54 46 78 34 100 34 C124 34 146 46 142 92 C132 76 116 68 100 68 C84 68 68 76 58 92Z"
                  fill="#111"
                  stroke="#f2efe9"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />

                {/* headphones */}
                <path d="M52 100 C46 24 154 24 148 100" fill="none" stroke="#e32b2b" strokeWidth="6" strokeLinecap="round" />
                <rect x="44" y="92" width="15" height="32" rx="6" fill="#e32b2b" stroke="#f2efe9" strokeWidth="3" />
                <rect x="141" y="92" width="15" height="32" rx="6" fill="#e32b2b" stroke="#f2efe9" strokeWidth="3" />

                {/* eyes */}
                <g clipPath={`url(#eyeL-${uid})`}>
                  <circle cx="81" cy="103" r="12" fill="#fff" />
                  <circle ref={pupilLRef} cx="81" cy="103" r="4.2" fill="#111" />
                  <rect className="lid" x="68" y="92" width="26" height="23" fill="#e3a97c" />
                </g>
                <g clipPath={`url(#eyeR-${uid})`}>
                  <circle cx="119" cy="103" r="12" fill="#fff" />
                  <circle ref={pupilRRef} cx="119" cy="103" r="4.2" fill="#111" />
                  <rect className="lid" x="106" y="92" width="26" height="23" fill="#e3a97c" />
                </g>

                {/* closed-eye lines (sleepy) */}
                <g className="closed" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M72 104 Q81 109 90 104" />
                  <path d="M110 104 Q119 109 128 104" />
                </g>

                {/* glasses */}
                <g fill="none" stroke="#f2efe9" strokeWidth="3">
                  <rect x="68" y="92" width="26" height="23" rx="8" />
                  <rect x="106" y="92" width="26" height="23" rx="8" />
                  <path d="M94 101 H106" />
                </g>

                {/* mouth */}
                <path className="m-smile" d="M89 126 Q100 135 111 126" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
                <path className="m-flat" d="M92 128 H108" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
                <ellipse className="m-o" cx="100" cy="128" rx="5" ry="6" fill="#111" />

                {/* sleepy z / thinking dots */}
                <g className="zz" fontFamily="ui-monospace,monospace" fontWeight="700" fill="#e32b2b">
                  <text x="150" y="44" fontSize="16">z</text>
                  <text x="162" y="28" fontSize="12">z</text>
                </g>
                <g className="dots" fill="#e32b2b">
                  <circle cx="148" cy="52" r="3" />
                  <circle cx="159" cy="44" r="3" />
                  <circle cx="170" cy="36" r="3" />
                </g>
              </g>

              {/* laptop */}
              <path d="M62 160 L138 160 L146 198 L54 198 Z" fill="#111" stroke="#f2efe9" strokeWidth="3" strokeLinejoin="round" />
              <g className="code">
                <text x="100" y="192" textAnchor="middle" fontFamily="ui-monospace,Menlo,monospace" fontWeight="700" fontSize="13" fill="#e32b2b">
                  &lt;/&gt;
                </text>
              </g>
              <circle cx="78" cy="172" r="7.5" fill="#f2efe9" />
              <text x="78" y="174.6" textAnchor="middle" fontFamily="ui-monospace,monospace" fontWeight="700" fontSize="7" fill="#111">
                $_
              </text>
              <g transform="rotate(6 118 172)">
                <rect x="105" y="165" width="26" height="13" rx="2" fill="#e32b2b" />
                <text x="118" y="174.5" textAnchor="middle" fontFamily="ui-monospace,monospace" fontWeight="700" fontSize="8" fill="#f2efe9">
                  404
                </text>
              </g>
              <rect x="46" y="198" width="108" height="7" rx="3" fill="#f2efe9" />

              {/* mug */}
              <g className="mug">
                <path className="steam" d="M167 176 q-4 -6 0 -11 q4 -5 0 -10" fill="none" stroke="#8a8a8a" strokeWidth="2" strokeLinecap="round" />
                <path d="M178 186 h5 a5.5 5.5 0 0 1 0 12 h-5" fill="none" stroke="#f2efe9" strokeWidth="3" />
                <rect x="156" y="180" width="22" height="24" rx="4" fill="#1c1c1c" stroke="#f2efe9" strokeWidth="3" />
                <rect x="158" y="189" width="18" height="5" fill="#e32b2b" />
              </g>
            </g>
          </g>
        </svg>

        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap border-2 border-[var(--ink)] bg-[#141414] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#f2efe9] shadow-[3px_3px_0_#e32b2b]">
          <span
            className={`mr-1.5 inline-block h-2 w-2 rounded-full ${
              visualState === "sleepy" ? "bg-[#8a8a8a]" : visualState === "active" ? "bg-[#22C55E]" : "bg-[#e32b2b]"
            }`}
          />
          <span>node: {visualState}</span>
        </div>
      </div>

      {/* Brutalist Speech Bubble next to Avatar */}
      <div className="w-full flex-1 border-2 border-[var(--ink)] bg-[var(--surface)] px-3.5 py-2.5 font-mono text-xs shadow-[3px_3px_0_#e32b2b] sm:mb-2">
        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[var(--muted-ink)]">
          <span>sathvik.agent // v2.6</span>
          <span className="text-[#e32b2b]">interactive</span>
        </div>
        <p className="mt-1 font-medium text-[var(--ink)]">{BUBBLE_TEXT[state]}</p>
        <p className="mt-1 text-[10px] text-[var(--muted-ink)]">
          Click avatar to poke · Type <span className="text-[#e32b2b]">projects</span>, <span className="text-[#e32b2b]">skills</span>, or <span className="text-[#e32b2b]">blogs</span> below
        </p>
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

      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-8">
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
