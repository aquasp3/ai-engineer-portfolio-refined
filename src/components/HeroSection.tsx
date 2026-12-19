import { useCallback, useEffect, useState } from "react";
import { ArrowDown, Download, ExternalLink, FileText, Github, Linkedin, Mail, X } from "lucide-react";
import { CONTACT_INFO } from "@/data/commands.data";
import DeveloperCharacter, { type CharacterState } from "@/components/DeveloperCharacter";
import Terminal from "@/components/Terminal";
import MagneticIcon from "@/components/MagneticIcon";
import { Button } from "@/components/ui/button";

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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#110506]/80 p-0 sm:items-center sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ink-box animate-sheet-up flex h-[90svh] w-full max-w-4xl flex-col bg-[var(--term-bg)] text-[var(--term-ink)] shadow-[0_-6px_0_var(--accent)] sm:h-[88svh] sm:shadow-[6px_6px_0_var(--accent)]"
      >
        <div className="mx-auto mt-2 h-1 w-10 bg-[var(--term-border)] sm:hidden" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--term-border)] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="inline-block h-2.5 w-2.5 bg-[var(--accent)]" />
            <span className="text-[var(--gold)]">sathvik@portfolio:~/resume.pdf</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={CONTACT_INFO.resume}
              download="Sathvik-Konduri-Resume.pdf"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[var(--gold)] bg-[var(--accent)] px-3 font-mono text-xs font-bold text-[#FFF0DC] transition-transform duration-[var(--d-fast)] active:scale-95"
            >
              <Download size={13} /> Download
            </a>
            <a
              href={CONTACT_INFO.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[var(--term-ink)] px-3 font-mono text-xs text-[var(--term-ink)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              <ExternalLink size={13} /> New Tab
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 border border-[var(--term-border)] px-2.5 font-mono text-xs text-[var(--term-ink)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              <X size={14} /> ESC
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[var(--term-surface)]">
          <object
            data={`${CONTACT_INFO.resume}#view=FitH&toolbar=0`}
            type="application/pdf"
            className="h-full w-full"
          >
            <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center font-mono text-xs text-[var(--term-ink)]">
              <p>Tap below to view or download the PDF on mobile.</p>
              <a
                href={CONTACT_INFO.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 border-2 border-[var(--gold)] bg-[var(--accent)] px-5 py-2.5 font-bold text-[#FFF0DC]"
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

const HeroSection = () => {
  const [botState, setBotState] = useState<CharacterState>("sleepy");
  const triggerResume = () => window.dispatchEvent(new Event("open-resume-modal"));

  const handleProximity = useCallback((near: boolean) => {
    setBotState((curr) => {
      if (near && curr === "sleepy") return "active";
      if (!near && curr === "active") return "sleepy";
      return curr;
    });
  }, []);

  return (
    <section
      id="about"
      style={{ contain: "layout paint style" }}
      className="layout-shell relative flex min-h-[calc(100svh-76px)] flex-col justify-center py-8 sm:py-12"
    >
      <style>{`
        @keyframes heroRise {
          0% { opacity: 0; transform: translate3d(0, 14px, 0); }
          100% { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        .hero-stagger {
          opacity: 0;
          animation: heroRise 420ms var(--ease-spring) var(--stagger-delay, 0ms) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-stagger { opacity: 1; animation: none; }
        }
      `}</style>

      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-10">
        {/* Left Column: Status, Headline, Value Prop, Metrics, CTAs */}
        <div>
          <div
            style={{ "--stagger-delay": "0ms" } as React.CSSProperties}
            className="hero-stagger inline-flex items-center gap-2 border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink)] shadow-[3px_3px_0_var(--accent)]"
          >
            <span className="stark-ring" aria-hidden="true" />
            <span>OPEN TO AI/ML ROLES // HYDERABAD, IN</span>
          </div>

          <h1 className="font-display mt-5 select-none text-[clamp(2.75rem,11vw,4.25rem)] leading-[0.94] lg:text-[clamp(3.6rem,6vw,5.4rem)]">
            <span
              style={{ "--stagger-delay": "65ms" } as React.CSSProperties}
              className="hero-stagger inline-block text-[var(--ink)]"
            >
              Sathvik
            </span>
            <br />
            <span
              style={{ "--stagger-delay": "130ms" } as React.CSSProperties}
              className="hero-stagger inline-block text-[var(--accent-text)]"
            >
              Konduri<span className="text-[var(--gold)]">.</span>
            </span>
          </h1>

          <p
            style={{ "--stagger-delay": "195ms" } as React.CSSProperties}
            className="hero-stagger mt-4 max-w-[48ch] text-base leading-7 text-[var(--muted-ink)] sm:text-lg"
          >
            I build AI systems that are fast, measurable, and shipped—RAG, computer vision, and
            bilingual speech benchmarked before launch.
          </p>

          <div
            style={{ "--stagger-delay": "260ms" } as React.CSSProperties}
            className="hero-stagger mt-5 grid max-w-[460px] grid-cols-3 border-2 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0_var(--border)] tabular-nums"
          >
            <div className="border-r-2 border-[var(--border)] px-3 py-2.5">
              <div className="font-mono text-xs font-bold text-[var(--accent-text)] sm:text-sm">0.906</div>
              <div className="font-mono text-[10px] text-[var(--muted-ink)]">Top-3 RAG</div>
            </div>
            <div className="border-r-2 border-[var(--border)] px-3 py-2.5">
              <div className="font-mono text-xs font-bold text-[var(--accent-text)] sm:text-sm">60 min</div>
              <div className="font-mono text-[10px] text-[var(--muted-ink)]">ER forecast</div>
            </div>
            <div className="px-3 py-2.5">
              <div className="font-mono text-xs font-bold text-[var(--accent-text)] sm:text-sm">EN / TE</div>
              <div className="font-mono text-[10px] text-[var(--muted-ink)]">Neural TTS</div>
            </div>
          </div>

          <div
            style={{ "--stagger-delay": "325ms" } as React.CSSProperties}
            className="hero-stagger mt-6 flex flex-wrap items-center gap-3"
          >
            <Button variant="primary" size="lg" morph onClick={triggerResume} className="px-5">
              <FileText size={16} /> Resume
            </Button>
            <MagneticIcon>
              <a
                href={CONTACT_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="ink-btn-secondary w-[44px] px-0"
              >
                <Github size={17} />
              </a>
            </MagneticIcon>
            <MagneticIcon>
              <a
                href={CONTACT_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="ink-btn-secondary w-[44px] px-0"
              >
                <Linkedin size={17} />
              </a>
            </MagneticIcon>
            <MagneticIcon>
              <a
                href={CONTACT_INFO.mailto}
                aria-label="Send email"
                className="ink-btn-secondary w-[44px] px-0"
              >
                <Mail size={17} />
              </a>
            </MagneticIcon>
          </div>
        </div>

        {/* Right Column: Bot strictly LEFT of CLI on sm+/desktop, stacked on <640px */}
        <div
          style={{ "--stagger-delay": "200ms" } as React.CSSProperties}
          className="hero-stagger hud-corners grid min-w-0 grid-cols-1 items-end gap-4 border-2 border-[var(--border)] bg-[var(--surface-subtle)]/75 p-4 shadow-[5px_5px_0_var(--border)] sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-5 sm:p-5"
        >
          <div className="flex justify-center sm:justify-start">
            <DeveloperCharacter
              state={botState}
              onPoke={() => setBotState((s) => (s === "sleepy" ? "idle" : s))}
              onProximityChange={handleProximity}
            />
          </div>
          <div className="min-w-0">
            <Terminal onOpenResume={triggerResume} onBotStateChange={setBotState} />
          </div>
        </div>
      </div>

      <div className="mt-10 flex justify-center lg:mt-12">
        <a
          href="#featured"
          onClick={(e) => {
            if (!document.getElementById("featured")) {
              e.preventDefault();
              window.scrollBy({ top: window.innerHeight * 0.85, behavior: "smooth" });
            }
          }}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[var(--muted-ink)] transition-colors duration-[var(--d-fast)] hover:text-[var(--gold)]"
        >
          <span>SCROLL</span>
          <ArrowDown size={13} />
        </a>
      </div>
    </section>
  );
};

export { DeveloperCharacter, ResumeModal };
export default HeroSection;
