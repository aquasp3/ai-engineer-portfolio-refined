import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects, type ProjectCategory } from "@/data/portfolio";
import MagneticIcon from "@/components/MagneticIcon";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "RAG & Agents",
  "Speech & CV",
  "Full-Stack & ML",
];

const ProjectsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRepo = searchParams.get("repo");
  const initialIdx = initialRepo
    ? Math.max(0, projects.findIndex((p) => p.repo === initialRepo))
    : 0;

  const [selectedCategory, setSelectedCategory] = useState<"All" | ProjectCategory>("All");
  const [index, setIndex] = useState(initialIdx);
  const [stage, setStage] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);

  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const safeIndex = index < filteredProjects.length ? index : 0;
  const project = filteredProjects[safeIndex];

  const change = useCallback(
    (next: number) => {
      setIndex((prev) => {
        const current = prev < filteredProjects.length ? prev : 0;
        return (current + next + filteredProjects.length) % filteredProjects.length;
      });
      setStage(0);
      if (searchParams.has("repo")) {
        setSearchParams({}, { replace: true });
      }
    },
    [filteredProjects.length, searchParams, setSearchParams]
  );

  const handleCategoryChange = (category: "All" | ProjectCategory) => {
    setSelectedCategory(category);
    setIndex(0);
    setStage(0);
    if (searchParams.has("repo")) {
      setSearchParams({}, { replace: true });
    }
  };

  // Keyboard navigation: Left/Right arrows for projects, 1-4 for architecture stages
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        change(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        change(1);
      } else if (/^[1-9]$/.test(event.key)) {
        const stageIdx = Number(event.key) - 1;
        if (project && stageIdx < project.stages.length) {
          setStage(stageIdx);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [change, project]);

  return (
    <section className="layout-shell py-12 sm:py-20">
      {/* Header */}
      <div className="mb-8 text-center sm:mb-10">
        <p className="font-mono text-xs text-[var(--accent-text)]">02 // PROJECTS</p>
        <h1 className="font-display mt-3 text-5xl sm:text-6xl">
          Systems in the
          <br />
          project archive.
        </h1>

        {/* Single Clean Category Filter Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`border-2 border-[var(--border)] px-3.5 py-1.5 font-mono text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
                  isActive
                    ? "bg-[var(--accent)] text-[#FFF0DC] shadow-[3px_3px_0_var(--border)]"
                    : "bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--gold)]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Architecture Frame */}
      <div className="flex items-center justify-center gap-2 sm:gap-6">
        <button
          type="button"
          onClick={() => change(-1)}
          aria-label="Previous project"
          className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-[3px_3px_0_var(--accent)] transition-transform hover:border-[var(--gold)] active:translate-y-0.5 cursor-pointer"
        >
          <MagneticIcon>
            <ArrowLeft size={18} />
          </MagneticIcon>
        </button>

        <div
          ref={frameRef}
          onPointerMove={(event) => {
            const box = frameRef.current?.getBoundingClientRect();
            if (box) {
              const rotateX = ((event.clientY - box.top) / box.height - 0.5) * -8;
              const rotateY = ((event.clientX - box.left) / box.width - 0.5) * 8;
              frameRef.current.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            }
          }}
          onPointerLeave={() => {
            if (frameRef.current) {
              frameRef.current.style.transform =
                "perspective(900px) rotateX(0deg) rotateY(0deg)";
            }
          }}
          className="ink-box hud-corners min-h-[300px] min-w-0 flex-1 transition-transform duration-150 will-change-transform sm:min-h-[380px]"
        >
          <div className="p-4 sm:p-10">
            {/* Top Meta Row + Subtle Keyboard Hints */}
            <div className="flex items-center justify-between font-mono text-[10px] text-[var(--muted-ink)]">
              <span>
                ARCHITECTURE / {String(safeIndex + 1).padStart(2, "0")}
              </span>
              <span className="hidden sm:inline opacity-75">
                [←/→] switch · [1–{project.stages.length}] inspect
              </span>
              <span>
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {String(filteredProjects.length).padStart(2, "0")}
              </span>
            </div>

            {/* Pipeline Nodes */}
            <AnimatePresence mode="wait">
              <motion.div
                key={project.repo}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-8 flex min-h-[220px] items-center justify-center sm:min-h-[240px]"
              >
                <div className="flex w-full min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-0">
                  {project.stages.map((item, itemIndex) => {
                    const isActiveStage = stage === itemIndex;
                    return (
                      <div
                        key={item.label}
                        className="flex min-w-0 flex-1 flex-col items-center sm:flex-row"
                      >
                        <button
                          type="button"
                          onClick={() => setStage(itemIndex)}
                          className={`relative min-h-[64px] w-full px-3 py-2 text-xs font-bold sm:min-h-[78px] sm:min-w-0 cursor-pointer ${
                            isActiveStage ? "stage-node-active" : "stage-node"
                          }`}
                        >
                          <span
                            className={`block font-mono text-[9px] mb-1 ${
                              isActiveStage
                                ? "text-white/85"
                                : "text-[var(--muted-ink)]"
                            }`}
                          >
                            0{itemIndex + 1}
                          </span>
                          {item.label}
                        </button>

                        {itemIndex < project.stages.length - 1 && (
                          <span
                            className={`h-3 border-l-2 sm:h-0 sm:w-8 sm:shrink-0 sm:border-l-0 sm:border-t-2 transition-colors ${
                              itemIndex < stage
                                ? "border-[var(--accent)]"
                                : "border-[var(--ink)]/35"
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Active Stage Description */}
            <div className="mx-auto mt-5 max-w-xl border-l-2 border-[var(--accent)] pl-3 min-h-[3rem] flex items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${project.repo}-${stage}`}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.15 }}
                  className="text-sm leading-6 text-[var(--muted-ink)]"
                >
                  <strong className="font-mono text-xs text-[var(--ink)] mr-2">
                    [{project.stages[stage]?.label}]
                  </strong>
                  {project.stages[stage]?.note}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => change(1)}
          aria-label="Next project"
          className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-[3px_3px_0_var(--accent)] transition-transform hover:border-[var(--gold)] active:translate-y-0.5 cursor-pointer"
        >
          <MagneticIcon>
            <ArrowRight size={18} />
          </MagneticIcon>
        </button>
      </div>

      {/* Project Details Below Frame */}
      <AnimatePresence mode="wait">
        <motion.div
          key={project.repo}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="mt-9 font-mono text-xs tracking-wider text-[var(--accent-text)]">
            {project.tag}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {project.title}
          </h2>
          <p className="mt-4 leading-7 text-[var(--muted-ink)]">
            {project.summary}{" "}
            <strong className="text-[var(--ink)]">{project.outcome}</strong>
          </p>

          {/* Benchmark Metric Badges */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {project.metrics.map((metric) => (
                <span
                  key={metric}
                  className="border-2 border-[var(--accent)] bg-[var(--accent)]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--accent-text)]"
                >
                  {metric}
                </span>
              ))}
            </div>
          )}

          {/* Tech Stack Tags */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {project.stack.map((item) => (
              <span
                key={item}
                className="border-2 border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink)]"
              >
                {item}
              </span>
            ))}
          </div>

          {/* Primary Action */}
          <div className="mt-7 flex justify-center">
            <a
              href={`https://github.com/aquasp3/${project.repo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ink-btn-primary px-6"
            >
              <Github size={16} /> GitHub Repo <ArrowUpRight size={15} />
            </a>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

export default ProjectsPage;
