import { useEffect, useId, useRef, useState } from "react";
import { damp, pointerState, subscribeFrame } from "@/lib/motionEngine";

export type CharacterState =
  | "idle"
  | "active"
  | "listening"
  | "thinking"
  | "routing"
  | "happy"
  | "confused"
  | "sleepy";

const POKE_LINES = ["+1 xp", "coffee++", "0xCAFE", "shipped!", "ready!"];

const DeveloperCharacter = ({
  state,
  onPoke,
  onProximityChange,
}: {
  state: CharacterState;
  onPoke?: () => void;
  onProximityChange?: (near: boolean) => void;
}) => {
  const uid = useId().replace(/:/g, "");
  const stageRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const glyphsRef = useRef<SVGGElement>(null);
  const pupilLRef = useRef<SVGCircleElement>(null);
  const pupilRRef = useRef<SVGCircleElement>(null);
  const cachedRect = useRef({ cx: 0, cy: 0 });
  const nearRef = useRef(false);
  const [poking, setPoking] = useState(false);
  const [pokeBadge, setPokeBadge] = useState<string | null>(null);
  const pokeCountRef = useRef(0);

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    let gx = 0;
    let gy = 0;

    const unsubscribe = subscribeFrame((dt) => {
      let tx = 0;
      let ty = 0;
      let tr = visualState === "sleepy" ? 4 : 0;
      let tgx = 0;
      let tgy = 0;

      if (pointerState.active && !pointerState.isTouch) {
        const dx = pointerState.x - cachedRect.current.cx;
        const dy = pointerState.y - cachedRect.current.cy;
        const d = Math.hypot(dx, dy) || 1;

        const isNear = d < 280;
        if (isNear !== nearRef.current) {
          nearRef.current = isNear;
          onProximityChange?.(isNear);
        }

        const k = Math.min(d / 200, 1);
        tgx = -(dx / d) * 6 * k;
        tgy = -(dy / d) * 5 * k;

        if (visualState === "thinking") {
          tx = 3;
          ty = -3.5;
          tr = -4;
        } else if (visualState !== "sleepy") {
          tx = (dx / d) * 4.2 * k;
          ty = (dy / d) * 3.5 * k;
          tr = Math.max(-5.5, Math.min(5.5, (dx / d) * 5.5 * k));
        }
      } else if (visualState === "thinking") {
        tx = 3;
        ty = -3.5;
        tr = -4;
      }

      px = damp(px, tx, 15, dt);
      py = damp(py, ty, 15, dt);
      hr = damp(hr, tr, 7, dt);
      gx = damp(gx, tgx, 5, dt);
      gy = damp(gy, tgy, 5, dt);

      const eyeTransform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
      if (pupilLRef.current) pupilLRef.current.style.transform = eyeTransform;
      if (pupilRRef.current) pupilRRef.current.style.transform = eyeTransform;
      if (headRef.current) headRef.current.style.transform = `rotate(${hr.toFixed(2)}deg)`;
      if (glyphsRef.current) {
        glyphsRef.current.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0)`;
      }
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
    <div ref={stageRef} className="relative w-[136px] shrink-0 select-none sm:w-[152px]">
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
        .animate-pop-float { animation: popFloat 900ms var(--ease-spring) forwards; }
        @media (prefers-reduced-motion: reduce) { .sk-av * { animation: none !important; } }
      `}</style>

      {pokeBadge && (
        <span
          aria-hidden="true"
          className="animate-pop-float pointer-events-none absolute -top-2 right-2 z-20 border border-[var(--gold)] bg-[var(--term-bg)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--gold)]"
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
            <circle cx="1" cy="1" r="1" fill="var(--term-border)" />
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

        <circle
          cx="100"
          cy="112"
          r="94"
          fill={`url(#dots-${uid})`}
          stroke="var(--border-subtle)"
          strokeWidth="2"
          strokeDasharray="4 6"
        />

        <g
          ref={glyphsRef}
          className="glyphs"
          fontFamily="'DM Mono', ui-monospace, monospace"
          fontWeight="700"
          fill="var(--gold)"
        >
          <text x="4" y="74" fontSize="14">{`{ }`}</text>
          <text x="168" y="98" fontSize="13" fill="var(--muted-ink)">0x</text>
          <text x="4" y="140" fontSize="14" fill="var(--muted-ink)">λ</text>
          <text x="178" y="150" fontSize="14">;</text>
        </g>

        <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
          <g className={poking ? "poke" : "breath"}>
            {/* hard offset shadow */}
            <use href={`#bodyS-${uid}`} fill="var(--accent)" transform="translate(5 5)" />
            <use href={`#headS-${uid}`} fill="var(--accent)" transform="translate(5 5)" />

            {/* hoodie */}
            <use href={`#bodyS-${uid}`} fill="var(--term-surface)" stroke="var(--term-ink)" strokeWidth="3" strokeLinejoin="round" />
            <path d="M72 150 C78 168 122 168 128 150" fill="none" stroke="var(--term-ink)" strokeWidth="3" strokeLinecap="round" />
            <path d="M88 160 V178 M112 160 V178" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />

            {/* head group (tilts with pointer) */}
            <g ref={headRef} style={{ transformOrigin: "100px 140px" }}>
              <path
                d="M46 112 C34 54 66 22 100 22 C134 22 166 54 154 112 C150 134 140 146 100 150 C60 146 50 134 46 112 Z"
                fill="var(--accent)"
                transform="translate(5 5)"
              />
              <path
                d="M46 112 C34 54 66 22 100 22 C134 22 166 54 154 112 C150 134 140 146 100 150 C60 146 50 134 46 112 Z"
                fill="var(--term-surface)"
                stroke="var(--term-ink)"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <use href={`#headS-${uid}`} fill="#E3A97C" stroke="var(--term-ink)" strokeWidth="3" />

              {/* hair */}
              <path
                d="M58 92 C54 46 78 34 100 34 C124 34 146 46 142 92 C132 76 116 68 100 68 C84 68 68 76 58 92Z"
                fill="#110506"
                stroke="var(--term-ink)"
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* headphones */}
              <path d="M52 100 C46 24 154 24 148 100" fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" />
              <rect x="44" y="92" width="15" height="32" rx="6" fill="var(--accent)" stroke="var(--term-ink)" strokeWidth="3" />
              <rect x="141" y="92" width="15" height="32" rx="6" fill="var(--accent)" stroke="var(--term-ink)" strokeWidth="3" />

              {/* eyes */}
              <g clipPath={`url(#eyeL-${uid})`}>
                <circle cx="81" cy="103" r="12" fill="#FFF8EE" />
                <circle ref={pupilLRef} cx="81" cy="103" r="4.2" fill="#110506" />
                <rect className="lid" x="68" y="92" width="26" height="23" fill="#E3A97C" />
              </g>
              <g clipPath={`url(#eyeR-${uid})`}>
                <circle cx="119" cy="103" r="12" fill="#FFF8EE" />
                <circle ref={pupilRRef} cx="119" cy="103" r="4.2" fill="#110506" />
                <rect className="lid" x="106" y="92" width="26" height="23" fill="#E3A97C" />
              </g>

              {/* closed-eye lines (sleepy) */}
              <g className="closed" fill="none" stroke="#110506" strokeWidth="2.5" strokeLinecap="round">
                <path d="M72 104 Q81 109 90 104" />
                <path d="M110 104 Q119 109 128 104" />
              </g>

              {/* glasses */}
              <g fill="none" stroke="var(--term-ink)" strokeWidth="3">
                <rect x="68" y="92" width="26" height="23" rx="8" />
                <rect x="106" y="92" width="26" height="23" rx="8" />
                <path d="M94 101 H106" />
              </g>

              {/* mouth */}
              <path className="m-smile" d="M89 126 Q100 135 111 126" fill="none" stroke="#110506" strokeWidth="3" strokeLinecap="round" />
              <path className="m-flat" d="M92 128 H108" fill="none" stroke="#110506" strokeWidth="3" strokeLinecap="round" />
              <ellipse className="m-o" cx="100" cy="128" rx="5" ry="6" fill="#110506" />

              {/* sleepy z / thinking dots */}
              <g className="zz" fontFamily="'DM Mono', monospace" fontWeight="700" fill="var(--gold)">
                <text x="150" y="44" fontSize="16">z</text>
                <text x="162" y="28" fontSize="12">z</text>
              </g>
              <g className="dots" fill="var(--gold)">
                <circle cx="148" cy="52" r="3" />
                <circle cx="159" cy="44" r="3" />
                <circle cx="170" cy="36" r="3" />
              </g>
            </g>

            {/* laptop */}
            <path d="M62 160 L138 160 L146 198 L54 198 Z" fill="#110506" stroke="var(--term-ink)" strokeWidth="3" strokeLinejoin="round" />
            <g className="code">
              <text x="100" y="192" textAnchor="middle" fontFamily="'DM Mono', monospace" fontWeight="700" fontSize="13" fill="var(--gold)">
                &lt;/&gt;
              </text>
            </g>
            <circle cx="78" cy="172" r="7.5" fill="var(--term-ink)" />
            <text x="78" y="174.6" textAnchor="middle" fontFamily="'DM Mono', monospace" fontWeight="700" fontSize="7" fill="#110506">
              $_
            </text>
            <g transform="rotate(6 118 172)">
              <rect x="105" y="165" width="26" height="13" rx="2" fill="var(--accent)" />
              <text x="118" y="174.5" textAnchor="middle" fontFamily="'DM Mono', monospace" fontWeight="700" fontSize="8" fill="#FFF0DC">
                404
              </text>
            </g>
            <rect x="46" y="198" width="108" height="7" rx="3" fill="var(--term-ink)" />

            {/* mug */}
            <g className="mug">
              <path className="steam" d="M167 176 q-4 -6 0 -11 q4 -5 0 -10" fill="none" stroke="var(--term-muted)" strokeWidth="2" strokeLinecap="round" />
              <path d="M178 186 h5 a5.5 5.5 0 0 1 0 12 h-5" fill="none" stroke="var(--term-ink)" strokeWidth="3" />
              <rect x="156" y="180" width="22" height="24" rx="4" fill="var(--term-surface)" stroke="var(--term-ink)" strokeWidth="3" />
              <rect x="158" y="189" width="18" height="5" fill="var(--gold)" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
};

export default DeveloperCharacter;
