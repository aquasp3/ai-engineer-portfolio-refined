import { useEffect, useRef, useState, type ReactNode } from "react";
import { Download, ExternalLink, FileText, Github, Linkedin, Mail, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { contact } from "@/data/portfolio";
import { parseCommand } from "@/lib/cliCommands";
import { intentTargetPath, matchIntent } from "@/lib/intents";

type CharacterState = "idle" | "listening" | "thinking" | "routing" | "happy" | "confused" | "sleepy";
type TerminalLine = { id: number; content: string | ReactNode; tone?: "normal" | "error" | "accent" };

const commands = [
  "help",
  "ls",
  "cd",
  "open",
  "projects",
  "experience",
  "skills",
  "blogs",
  "resume",
  "contact",
  "about",
  "work",
  "results",
  "copy",
  "medium",
  "whoami",
  "clear",
];

const pagePaths = {
  projects: "/projects",
  experience: "/experience",
  skills: "/skills",
  blogs: "/blogs",
  contact: "/contact",
};

const pokeQuips = [
  "hey! watch the hair!",
  "compiling caffeine...",
  "404: personal space",
  "0.906 Top-3 accuracy btw",
  "pong! latency: 12ms",
];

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
        className="ink-box animate-sheet-up flex h-[90svh] w-full max-w-4xl flex-col bg-[#181818] text-[#F4F2EC] shadow-[0_-6px_0px_#E12D26] sm:h-[88svh] sm:shadow-[6px_6px_0px_#E12D26]"
      >
        <div className="mx-auto mt-2 h-1 w-10 bg-[#5C5B57] sm:hidden" aria-hidden="true" />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#5C5B57] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="inline-block h-2.5 w-2.5 bg-[#E12D26]" />
            <span className="text-[#E12D26]">sathvik@portfolio:~/resume.pdf</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={contact.resume}
              download="Sathvik-Konduri-Resume.pdf"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#E12D26] bg-[#E12D26] px-3 font-mono text-xs font-bold text-[#181818] transition-transform duration-150 active:scale-95"
            >
              <Download size={13} /> Download
            </a>
            <a
              href={contact.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#F4F2EC] px-3 font-mono text-xs text-[#F4F2EC] transition-colors hover:border-[#E12D26] hover:text-[#E12D26]"
            >
              <ExternalLink size={13} /> New Tab
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 border border-[#5C5B57] px-2.5 font-mono text-xs text-[#F4F2EC] transition-colors hover:border-[#E12D26] hover:text-[#E12D26]"
            >
              <X size={14} /> ESC
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[#222220]">
          <object data={`${contact.resume}#view=FitH&toolbar=0`} type="application/pdf" className="h-full w-full">
            <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center font-mono text-xs text-[#F4F2EC]">
              <p>Tap below to view or save the high-res PDF on mobile.</p>
              <a
                href={contact.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#E12D26] bg-[#E12D26] px-5 py-2.5 font-bold text-[#181818]"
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
  isTalking,
  onPoke,
}: {
  state: CharacterState;
  isTalking: boolean;
  onPoke?: () => void;
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const pupilRef = useRef<SVGGElement>(null);
  const browRef = useRef<SVGGElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const visible = useRef(true);
  const rubCount = useRef(0);
  const rubTimer = useRef<number>(0);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [blink, setBlink] = useState(false);
  const [poked, setPoked] = useState(false);
  const [rubbed, setRubbed] = useState(false);
  const [quip, setQuip] = useState<string | null>(null);
  const [mouthFrame, setMouthFrame] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;

    const updateTarget = (clientX: number, clientY: number) => {
      const rect = root.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = (clientX - centerX) / (window.innerWidth * 0.5);
      const dy = (clientY - centerY) / (window.innerHeight * 0.5);
      target.current.x = Math.max(-14, Math.min(14, dx * 18));
      target.current.y = Math.max(-10, Math.min(10, dy * -14));
    };

    const move = (event: PointerEvent) => updateTarget(event.clientX, event.clientY);
    const recenter = () => {
      target.current = { x: 0, y: 0 };
    };

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            ([entry]) => {
              visible.current = entry.isIntersecting;
            },
            { threshold: 0 }
          )
        : null;

    let frame = 0;
    const animate = () => {
      if (visible.current && !document.hidden) {
        current.current.x += (target.current.x - current.current.x) * 0.14;
        current.current.y += (target.current.y - current.current.y) * 0.14;

        root.style.transform = `perspective(750px) rotateX(${current.current.y}deg) rotateY(${current.current.x}deg)`;

        const lookX = state === "thinking" ? 4.5 : Math.max(-5, Math.min(5, current.current.x * 0.38));
        const lookY = state === "thinking" ? -3 : Math.max(-3.5, Math.min(3.5, -current.current.y * 0.35));
        pupilRef.current?.style.setProperty("transform", `translate3d(${lookX}px, ${lookY}px, 0)`);

        const headTilt = poked ? -6 : state === "confused" ? 7 : current.current.x * 0.35;
        headRef.current?.style.setProperty("transform", `rotate(${headTilt}deg)`);

        const browLift = state === "listening" || rubbed ? -3.5 : state === "confused" ? -2 : 0;
        browRef.current?.style.setProperty("transform", `translate3d(0, ${browLift}px, 0)`);
      }
      frame = requestAnimationFrame(animate);
    };

    observer?.observe(root);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mouseleave", recenter);
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("mouseleave", recenter);
    };
  }, [reduced, state, poked, rubbed]);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 130);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [reduced]);

  useEffect(() => {
    if (!isTalking || reduced) {
      setMouthFrame(0);
      return;
    }
    const talkTimer = window.setInterval(() => {
      setMouthFrame((prev) => (prev + 1) % 3);
    }, 110);
    return () => window.clearInterval(talkTimer);
  }, [isTalking, reduced]);

  const isBusy = state === "thinking" || state === "routing";
  const isSleepy = state === "sleepy";
  const badgeColor =
    state === "happy" || state === "listening" || rubbed
      ? "#22C55E"
      : isSleepy
        ? "#6B6A65"
        : "#E12D26";

  const handlePoke = () => {
    onPoke?.();
    setPoked(true);
    setRubbed(false);
    const randomQuip = pokeQuips[Math.floor(Math.random() * pokeQuips.length)];
    setQuip(randomQuip);
    window.setTimeout(() => setPoked(false), 650);
    window.setTimeout(() => setQuip((q) => (q === randomQuip ? null : q)), 2200);
  };

  const handleHairRub = () => {
    if (reduced || poked) return;
    rubCount.current += 1;
    window.clearTimeout(rubTimer.current);
    rubTimer.current = window.setTimeout(() => {
      rubCount.current = 0;
    }, 600);

    if (rubCount.current >= 5 && !rubbed) {
      rubCount.current = 0;
      setRubbed(true);
      setQuip("focus mode: ON");
      window.setTimeout(() => setRubbed(false), 1600);
      window.setTimeout(() => setQuip((q) => (q === "focus mode: ON" ? null : q)), 2000);
    }
  };

  return (
    <div
      ref={rootRef}
      onClick={handlePoke}
      onPointerMove={handleHairRub}
      role="button"
      tabIndex={0}
      aria-label="Interactive Sathvik avatar — tap to interact"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlePoke();
        }
      }}
      className="group order-2 relative mx-auto w-[58%] max-w-[215px] cursor-pointer select-none transition-transform duration-150 active:scale-95 lg:order-1 lg:w-full lg:max-w-[265px]"
    >
      <style>{`
        @keyframes devBreathe {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes devZzz {
          0% { opacity: 0; transform: translate(0, 4px); }
          50% { opacity: 1; }
          100% { opacity: 0; transform: translate(10px, -16px); }
        }
        @keyframes quipPop {
          0% { opacity: 0; transform: translateY(6px) scale(0.92); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      {(quip || state === "confused") && (
        <div
          style={{ animation: "quipPop 180ms cubic-bezier(0.22, 1, 0.36, 1) forwards" }}
          className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap border-2 border-[var(--ink)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--ink)] shadow-[3px_3px_0px_#E12D26]"
        >
          {quip ?? "huh? try 'help'"}
        </div>
      )}

      <svg viewBox="0 0 260 250" className="w-full overflow-visible">
        <g stroke="var(--ink)" strokeWidth="3.5" fill="none" strokeLinecap="square" opacity="0.7">
          <path d="M44 48H28v16" />
          <path d="M216 48h16v16" />
          <path d="M44 202H28v-16" />
          <path d="M216 202h16v-16" />
        </g>

        <g style={{ animation: reduced || isSleepy ? "none" : "devBreathe 3.4s ease-in-out infinite" }}>
          <path
            d="M58 218 C62 178, 86 168, 130 168 C174 168, 198 178, 202 218 Z"
            fill="#181818"
            stroke="var(--ink)"
            strokeWidth="4"
          />
          <path d="M104 170 L130 198 L156 170" fill="none" stroke="#E12D26" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="112" y1="184" x2="112" y2="206" stroke="#F4F2EC" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="148" y1="184" x2="148" y2="206" stroke="#F4F2EC" strokeWidth="2.5" strokeLinecap="round" />

          <rect x="116" y="144" width="28" height="28" rx="6" fill="#D99B72" stroke="var(--ink)" strokeWidth="3.5" />

          <g ref={headRef} style={{ transformOrigin: "130px 112px", transition: "transform 160ms ease-out" }}>
            <rect x="74" y="102" width="14" height="24" rx="7" fill="#D99B72" stroke="var(--ink)" strokeWidth="3.5" />
            <rect x="172" y="102" width="14" height="24" rx="7" fill="#D99B72" stroke="var(--ink)" strokeWidth="3.5" />

            <path
              d="M84 88 C84 54, 176 54, 176 88 L174 124 C174 148, 152 158, 130 158 C108 158, 86 148, 86 124 Z"
              fill="#E5A97E"
              stroke="var(--ink)"
              strokeWidth="4"
            />

            <path
              d="M80 92 C76 56, 102 36, 134 38 C164 38, 184 56, 180 92 C175 74, 162 66, 146 68 C132 60, 112 62, 96 72 C88 76, 83 84, 80 92 Z"
              fill="#181818"
              stroke="var(--ink)"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M112 40 C124 28, 144 30, 152 42"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="3.5"
              strokeLinecap="round"
              style={{
                transform: rubbed ? "translateY(-3px) rotate(-6deg)" : "none",
                transformOrigin: "130px 40px",
                transition: "transform 150ms ease",
              }}
            />

            <g ref={browRef}>
              <path
                d={state === "confused" ? "M98 92 Q108 86 118 92" : "M98 94 Q108 90 118 94"}
                fill="none"
                stroke="#181818"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d={state === "confused" ? "M142 88 Q152 82 162 90" : "M142 94 Q152 90 162 94"}
                fill="none"
                stroke="#181818"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>

            {poked ? (
              <g stroke="#181818" strokeWidth="3.5" strokeLinecap="round" fill="none">
                <path d="M98 102 L114 108 L98 114" />
                <path d="M162 102 L146 108 L162 114" />
              </g>
            ) : isSleepy || blink ? (
              <g stroke="#181818" strokeWidth="3.5" strokeLinecap="round">
                <line x1="98" y1="108" x2="118" y2="108" />
                <line x1="142" y1="108" x2="162" y2="108" />
              </g>
            ) : state === "happy" || rubbed ? (
              <g stroke="#181818" strokeWidth="3.5" strokeLinecap="round" fill="none">
                <path d="M98 110 Q108 100 118 110" />
                <path d="M142 110 Q152 100 162 110" />
              </g>
            ) : (
              <>
                <circle cx="108" cy="108" r="9.5" fill="#FAF9F5" stroke="#181818" strokeWidth="2.8" />
                <circle cx="152" cy="108" r="9.5" fill="#FAF9F5" stroke="#181818" strokeWidth="2.8" />
                <g ref={pupilRef}>
                  <circle cx="108" cy="108" r={isBusy ? 4.8 : 4} fill="#181818" />
                  <circle cx="110" cy="106" r="1.5" fill="#FAF9F5" />
                  <circle cx="152" cy="108" r={isBusy ? 4.8 : 4} fill="#181818" />
                  <circle cx="154" cy="106" r="1.5" fill="#FAF9F5" />
                </g>
              </>
            )}

            <path
              d="M130 110 L127 123 L133 124"
              fill="none"
              stroke="#181818"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {poked ? (
              <ellipse cx="130" cy="138" rx="6" ry="7" fill="#181818" />
            ) : isTalking && mouthFrame === 1 ? (
              <ellipse cx="130" cy="137" rx="9" ry="5.5" fill="#181818" />
            ) : isTalking && mouthFrame === 2 ? (
              <path d="M120 135 Q130 144 140 135 Z" fill="#181818" />
            ) : state === "happy" || rubbed ? (
              <path d="M117 134 Q130 146 143 134" fill="none" stroke="#181818" strokeWidth="3.5" strokeLinecap="round" />
            ) : state === "confused" ? (
              <path d="M121 139 Q130 134 139 139" fill="none" stroke="#181818" strokeWidth="3" strokeLinecap="round" />
            ) : (
              <path d="M120 136 Q130 141 140 136" fill="none" stroke="#181818" strokeWidth="3.2" strokeLinecap="round" />
            )}
          </g>

          <path d="M78 214 L88 184 L172 184 L182 214 Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3.5" />
          <circle cx="130" cy="199" r="4" fill="#E12D26" />
        </g>

        {isSleepy && !reduced && (
          <g fill="var(--ink)" fontFamily="monospace" fontWeight="bold">
            <text x="186" y="72" fontSize="13" style={{ animation: "devZzz 2.2s ease-out infinite" }}>
              z
            </text>
            <text x="198" y="56" fontSize="16" style={{ animation: "devZzz 2.2s ease-out 0.7s infinite" }}>
              Z
            </text>
          </g>
        )}
      </svg>

      <span className="absolute -bottom-1 right-2 inline-flex items-center gap-1.5 border-2 border-[var(--ink)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--ink)] shadow-[2px_2px_0px_var(--ink)] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
        <span
          className={`inline-block h-2 w-2 rounded-full ${isBusy || state === "listening" ? "animate-ping" : ""}`}
          style={{ backgroundColor: badgeColor }}
        />
        node: {state}
      </span>
    </div>
  );
};

const TerminalBot = ({ onOpenResume }: { onOpenResume?: () => void }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const lineId = useRef(3);
  const historyIndex = useRef(-1);
  const running = useRef(false);
  const timers = useRef<number[]>([]);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 0, content: "stack: PyTorch · FastAPI · FAISS · LangGraph · YOLOv8", tone: "normal" },
    { id: 1, content: "shipped: 0.906 Top-3 RAG · 60-min ER Forecast · EN/TE TTS", tone: "normal" },
    { id: 2, content: 'type "help", tap a chip below, or poke my avatar', tone: "accent" },
  ]);
  const [typing, setTyping] = useState<{ id: number; full: string; visible: string } | null>(
    reduced ? null : { id: 2, full: 'type "help", tap a chip below, or poke my avatar', visible: "" }
  );
  const [state, setState] = useState<CharacterState>("idle");

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("ai-bot-state", { detail: state }));
  }, [state]);

  const append = (content: string | ReactNode, tone: TerminalLine["tone"] = "normal") => {
    const id = lineId.current++;
    setLines((current) => [...current, { id, content, tone }]);
    if (typeof content === "string" && !reduced) setTyping({ id, full: content, visible: "" });
  };
  const clear = () => {
    setLines([]);
    setTyping(null);
    setInput("");
  };
  const wake = () => {
    if (state === "sleepy") setState("idle");
  };

  useEffect(() => {
    if (!typing) return;
    if (reduced || typing.visible.length >= typing.full.length) {
      if (typing.visible.length >= typing.full.length) setTyping(null);
      return;
    }
    const timer = window.setTimeout(
      () =>
        setTyping((current) =>
          current ? { ...current, visible: current.full.slice(0, current.visible.length + 1) } : null
        ),
      15
    );
    return () => window.clearTimeout(timer);
  }, [typing, reduced]);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [lines, typing]);
  useEffect(() => {
    const sleep = window.setTimeout(() => setState("sleepy"), 45000);
    return () => window.clearTimeout(sleep);
  }, [input, lines, state]);
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const finish = (next: "happy" | "confused") => {
    setState(next);
    timers.current.push(window.setTimeout(() => setState("idle"), next === "happy" ? 1200 : 1500));
  };
  const route = (path: string) => {
    append(`opening ${path}...`, "accent");
    setState("thinking");
    timers.current.push(window.setTimeout(() => setState("routing"), 180));
    timers.current.push(
      window.setTimeout(() => {
        finish("happy");
        navigate(path);
        window.setTimeout(() => {
          const heading = document.querySelector("h1");
          heading?.setAttribute("tabindex", "-1");
          heading?.focus();
        }, 0);
        running.current = false;
      }, 350)
    );
  };
  const run = (raw: string) => {
    if (running.current) return;
    const command = raw.trim();
    if (!command) return;
    running.current = true;
    setHistory((items) => [command, ...items.filter((item) => item !== command)].slice(0, 20));
    historyIndex.current = -1;
    setInput("");
    if (typing) setTyping({ ...typing, visible: typing.full });
    append(`sathvik@portfolio:~$ ${command}`);
    const { name, argument } = parseCommand(command);
    const match = matchIntent(argument || name);

    if (name === "clear") {
      clear();
      running.current = false;
      finish("happy");
      return;
    }
    if (name === "help") {
      append("try: about · work · results · copy · projects · skills · experience · blogs · resume · contact · clear");
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "ls") {
      append("projects/  experience/  skills/  blogs/  contact/  resume.pdf");
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "whoami" || name === "about") {
      append(
        "Sathvik Konduri — Final-year CS (AI & ML) student in Hyderabad. I build practical AI assistants, voice tools, and web apps."
      );
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "work") {
      append(
        <div className="space-y-1 py-1">
          <div className="text-[#E12D26]">recent builds in plain English:</div>
          <div>
            01.{" "}
            <Link
              to="/projects?repo=deccan-faq-search"
              className="underline decoration-[#E12D26] underline-offset-2 hover:text-[#E12D26]"
            >
              Smart Banking Helpdesk
            </Link>{" "}
            — answers customer questions in under 0.1s
          </div>
          <div>
            02.{" "}
            <Link
              to="/projects?repo=er-cctv-queue-monitor"
              className="underline decoration-[#E12D26] underline-offset-2 hover:text-[#E12D26]"
            >
              PULSE Hospital Crowd Monitor
            </Link>{" "}
            — forecasts ER surges 60 min ahead from CCTV
          </div>
          <div>
            03.{" "}
            <Link
              to="/projects?repo=fastspeech2-dual-tts-english-telugu"
              className="underline decoration-[#E12D26] underline-offset-2 hover:text-[#E12D26]"
            >
              English & Telugu Voice Generator
            </Link>{" "}
            — turns text into natural speech
          </div>
        </div>
      );
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "results") {
      append(
        "Banking Helpdesk: 90.6% Top-3 accuracy in <0.1s · PULSE ER Monitor: 60-min surge forecasting · 11 engineering articles published on Medium."
      );
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "copy") {
      void navigator.clipboard?.writeText(contact.email);
      append(`copied ${contact.email} to clipboard`, "accent");
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "sudo" && argument === "hire sathvik") {
      append("permission granted", "accent");
      route("/contact");
      return;
    }
    if (name === "cd" && pagePaths[argument as keyof typeof pagePaths]) {
      route(pagePaths[argument as keyof typeof pagePaths]);
      return;
    }
    if (pagePaths[name as keyof typeof pagePaths]) {
      route(pagePaths[name as keyof typeof pagePaths]);
      return;
    }
    if (name === "resume" || (name === "open" && argument === "resume")) {
      onOpenResume?.();
      window.dispatchEvent(new Event("open-resume-modal"));
      append(
        <a href={contact.resume} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] underline">
          open resume.pdf ↗
        </a>,
        "accent"
      );
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "medium") {
      window.open(contact.medium, "_blank", "noopener,noreferrer");
      append(
        <a href={contact.medium} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] underline">
          read my 11 articles on Medium ↗
        </a>,
        "accent"
      );
      finish("happy");
      running.current = false;
      return;
    }
    if (name === "open" && ["github", "linkedin", "medium"].includes(argument)) {
      const target =
        argument === "github"
          ? contact.github
          : argument === "linkedin"
            ? contact.linkedin
            : contact.medium;
      window.open(target, "_blank", "noopener,noreferrer");
      append(
        <a href={target} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] underline">
          open {argument} ↗
        </a>,
        "accent"
      );
      finish("happy");
      running.current = false;
      return;
    }
    if (
      match?.target &&
      ["projects", "experience", "skills", "blogs", "contact"].includes(match.target) &&
      ["cd", "open"].includes(name)
    ) {
      route(intentTargetPath[match.target]);
      return;
    }
    const suggestion = match?.suggestion;
    append(
      <span>
        command not found: {command}
        {suggestion && (
          <>
            {" "}
            ·{" "}
            <button
              onClick={() => run(suggestion)}
              className="cursor-pointer text-[var(--accent)] underline hover:opacity-80"
            >
              did you mean: {suggestion}?
            </button>
          </>
        )}
      </span>,
      "error"
    );
    finish("confused");
    running.current = false;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    wake();
    if (typing) setTyping({ ...typing, visible: typing.full });
    if (event.key === "Enter") {
      event.preventDefault();
      run(input);
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setInput("");
      setState("idle");
    }
    if (event.key === "Tab") {
      event.preventDefault();
      const match = commands.find((command) => command.startsWith(input.toLowerCase()));
      if (match) setInput(match);
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.min(historyIndex.current + 1, history.length - 1);
      historyIndex.current = next;
      setInput(history[next] ?? "");
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = Math.max(historyIndex.current - 1, -1);
      historyIndex.current = next;
      setInput(history[next] ?? "");
    }
    if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      clear();
    }
  };

  return (
    <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,0.68fr)_minmax(0,1.32fr)] lg:gap-7">
      <DeveloperCharacter state={state} isTalking={Boolean(typing)} onPoke={wake} />
      <div className="order-1 min-w-0 ink-box bg-[#181818] p-4 text-[#F4F2EC] shadow-[4px_4px_0px_#E12D26] transition-transform duration-200 sm:p-5 lg:order-2">
        <div
          ref={outputRef}
          aria-live="polite"
          className="h-[clamp(165px,30svh,250px)] overflow-y-auto font-mono text-xs leading-6 sm:h-[clamp(210px,32svh,285px)]"
        >
          {lines.map((line) => (
            <div key={line.id} className={line.tone === "error" || line.tone === "accent" ? "text-[#E12D26]" : ""}>
              {typing?.id === line.id ? typing.visible : line.content}
            </div>
          ))}
          {state === "thinking" && (
            <div className="text-[#E12D26]">
              thinking
              <span className="ml-1 inline-flex gap-0.5">
                <i>.</i>
                <i>.</i>
                <i>.</i>
              </span>
            </div>
          )}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run(input);
          }}
          className="mt-3 flex items-center border-t border-[#5C5B57] pt-3"
        >
          <label htmlFor="terminal-input" className="sr-only">
            Terminal command
          </label>
          <span className="mr-2 shrink-0 text-[#E12D26]">sathvik@portfolio:~$</span>
          <input
            id="terminal-input"
            ref={inputRef}
            value={input}
            onChange={(event) => {
              wake();
              setInput(event.target.value);
              setState("listening");
            }}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[#F4F2EC] outline-none focus:ring-2 focus:ring-[#E12D26]"
          />
          <span className="ml-1 h-4 w-2 animate-pulse bg-[#E12D26]" aria-hidden="true" />
        </form>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {["projects", "skills", "experience", "blogs", "resume", "contact"].map((command) => (
            <button
              key={command}
              type="button"
              onClick={() => run(command)}
              className="min-h-[42px] shrink-0 cursor-pointer border border-[#F4F2EC] px-3 font-mono text-[11px] text-[#F4F2EC] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#E12D26] hover:bg-[#E12D26] hover:text-[#181818] hover:shadow-[3px_3px_0px_#F4F2EC] active:scale-95"
            >
              {command}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const HeroSection = () => {
  const triggerResume = () => window.dispatchEvent(new Event("open-resume-modal"));

  return (
    <section className="layout-shell grid min-h-[calc(100svh-84px)] items-center gap-7 py-6 sm:py-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:gap-[clamp(24px,4vw,56px)] lg:py-8">
      <div>
        <div className="inline-flex items-center gap-2 border-2 border-[var(--ink)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider shadow-[2px_2px_0px_var(--accent)]">
          <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
          <span>OPEN TO AI/ML ROLES // HYDERABAD, IN</span>
        </div>

        <h1 className="font-display group mt-5 select-none text-[clamp(2.75rem,13vw,4.25rem)] leading-[0.94] lg:text-[clamp(4rem,6.8vw,6.25rem)]">
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">Sathvik</span>
          <br />
          <span className="inline-block text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-2">
            Konduri.
          </span>
        </h1>

        <p className="mt-5 max-w-[54ch] text-base leading-7 text-[var(--muted-ink)] sm:text-lg sm:leading-8">
          Final-year CS (AI & ML) engineer building low-latency retrieval engines, real-time computer vision pipelines,
          and bilingual speech systems—benchmarked before they ship.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-3.5">
          <button type="button" onClick={triggerResume} className="ink-btn-primary cursor-pointer px-4">
            <FileText size={16} /> Resume
          </button>
          <a
            href={contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="ink-btn-secondary px-4"
          >
            <Github size={16} /> GitHub
          </a>
          <a
            href={contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="ink-btn-secondary px-4"
          >
            <Linkedin size={16} /> LinkedIn
          </a>
          <a href={contact.mailto} className="ink-btn-secondary px-4">
            <Mail size={16} /> Email
          </a>
        </div>
      </div>

      <div className="min-w-0">
        <TerminalBot onOpenResume={triggerResume} />
      </div>
    </section>
  );
};

export { DeveloperCharacter, ResumeModal, TerminalBot };
export default HeroSection;
