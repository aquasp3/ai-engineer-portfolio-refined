import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BOOT_LINES,
  CHIP_COMMANDS,
  COMMAND_REGISTRY,
  VIRTUAL_FS,
  findCommand,
  suggestClosestCommand,
  TERMINAL_PROJECTS,
} from "@/data/commands.data";
import { subscribeFrame } from "@/lib/motionEngine";
import { DeveloperCharacter } from "@/components/HeroSection";

export type BotState = "idle" | "active" | "listening" | "thinking" | "routing" | "happy" | "confused" | "sleepy";

const BOOT_SEEN_KEY = "sathvik_cli_boot_seen_v1";
const HISTORY_KEY = "sathvik_cli_history_v1";
const MAX_BLOCKS = 200;
const BRAILLE_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

const CHIP_ROUTE_FALLBACK: Record<string, string> = {
  projects: "/projects",
  skills: "/skills",
  experience: "/experience",
  blogs: "/blogs",
  writing: "/blogs",
  contact: "/contact",
};

const tokenizeArgs = (raw: string): string[] => {
  const tokens: string[] = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    tokens.push(match[1] ?? match[2] ?? match[3]);
  }
  return tokens;
};

const KNOWN_CMD_SET = new Set(COMMAND_REGISTRY.flatMap((c) => [c.name, ...c.aliases]));

const Terminal = ({ onOpenResume }: { onOpenResume?: () => void }) => {
  const navigate = useNavigate();
  const shellRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const promptRowRef = useRef<HTMLFormElement>(null);

  const [inputValue, setInputValue] = useState("");
  const [ghostSuffix, setGhostSuffix] = useState("");
  const [botState, setBotState] = useState<BotState>("sleepy");
  const [showJumpPill, setShowJumpPill] = useState(false);
  const [highlightContact, setHighlightContact] = useState(false);

  const cwdRef = useRef("~");
  const userScrolledUpRef = useRef(false);
  const blockCountRef = useRef(0);
  const lastTabTimeRef = useRef(0);
  const abortTaskRef = useRef<(() => void) | null>(null);
  const commandQueueRef = useRef<string[]>([]);
  const isBusyRef = useRef(false);

  const historyRef = useRef<string[]>(
    (() => {
      try {
        const raw = sessionStorage.getItem(HISTORY_KEY);
        return raw ? (JSON.parse(raw) as string[]) : [];
      } catch {
        return [];
      }
    })()
  );
  const historyIdxRef = useRef(-1);

  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice =
    typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("ai-bot-state", { detail: botState }));
  }, [botState]);

  const scrollToBottom = useCallback((force = false) => {
    const el = outputRef.current;
    if (!el) return;
    if (force || !userScrolledUpRef.current) {
      el.scrollTop = el.scrollHeight;
      userScrolledUpRef.current = false;
      setShowJumpPill(false);
    }
  }, []);

  const handleOutputScroll = () => {
    const el = outputRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const scrolledUp = distanceFromBottom > 24;
    userScrolledUpRef.current = scrolledUp;
    setShowJumpPill(scrolledUp);
  };

  const appendBlock = useCallback(
    (node: HTMLElement) => {
      const out = outputRef.current;
      if (!out) return;
      node.classList.add("cli-block");
      out.appendChild(node);
      blockCountRef.current += 1;
      while (blockCountRef.current > MAX_BLOCKS && out.firstElementChild) {
        out.removeChild(out.firstElementChild);
        blockCountRef.current -= 1;
      }
      scrollToBottom(false);
    },
    [scrollToBottom]
  );

  const buildRichTextFragment = useCallback(
    (text: string, runCmd: (cmd: string) => void): DocumentFragment => {
      const frag = document.createDocumentFragment();
      const tokenRegex = /(https?:\/\/[^\s)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|`[^`]+`)/g;
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = tokenRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
        }
        const raw = match[0];
        if (raw.startsWith("http://") || raw.startsWith("https://")) {
          const a = document.createElement("a");
          a.href = raw;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.className = "cli-inline-link";
          a.textContent = raw;
          frag.appendChild(a);
        } else if (raw.includes("@") && !raw.startsWith("`")) {
          const a = document.createElement("a");
          a.href = `mailto:${raw}`;
          a.className = "cli-inline-link";
          a.textContent = raw;
          frag.appendChild(a);
        } else if (raw.startsWith("`") && raw.endsWith("`")) {
          const inner = raw.slice(1, -1);
          const firstWord = inner.split(/\s+/)[0]?.toLowerCase() ?? "";
          if (KNOWN_CMD_SET.has(firstWord)) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "cli-inline-cmd";
            btn.textContent = inner;
            btn.addEventListener("click", () => runCmd(inner));
            frag.appendChild(btn);
          } else {
            frag.appendChild(document.createTextNode(inner));
          }
        }
        lastIndex = match.index + raw.length;
      }
      if (lastIndex < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex)));
      }
      return frag;
    },
    []
  );

  const streamTextInto = useCallback(
    (el: HTMLElement, fullText: string, onDone?: () => void) => {
      if (reducedMotion || fullText.length < 70) {
        el.textContent = fullText;
        scrollToBottom(false);
        onDone?.();
        return () => {};
      }
      let cursor = 0;
      const charsPerSec = 260;
      const unsubscribe = subscribeFrame((dt) => {
        cursor = Math.min(fullText.length, cursor + Math.max(3, Math.ceil(charsPerSec * dt)));
        el.textContent = fullText.slice(0, cursor);
        scrollToBottom(false);
        if (cursor >= fullText.length) {
          unsubscribe();
          onDone?.();
        }
      });
      return unsubscribe;
    },
    [reducedMotion, scrollToBottom]
  );

  const computeAutocomplete = useCallback((val: string): { suffix: string; matches: string[] } => {
    if (!val) return { suffix: "", matches: [] };
    const parts = val.split(/\s+/);
    if (parts.length === 1) {
      const prefix = parts[0].toLowerCase();
      const allNames = [...COMMAND_REGISTRY.map((c) => c.name), "jarvis"];
      const matches = allNames.filter((n) => n.startsWith(prefix));
      const suffix = matches.length > 0 ? matches[0].slice(prefix.length) : "";
      return { suffix, matches };
    }
    const cmd = parts[0].toLowerCase();
    const argPrefix = parts.slice(1).join(" ").toLowerCase();
    let pool: string[] = [];
    if (cmd === "project") {
      pool = TERMINAL_PROJECTS.map((_, i) => `${i + 1}`).concat(TERMINAL_PROJECTS.map((p) => p.slug));
    } else if (cmd === "theme") {
      pool = ["dark", "light"];
    } else if (cmd === "cd" || cmd === "ls") {
      pool = ["projects", "skills", "experience", "blogs", "contact", "~"];
    } else if (cmd === "cat") {
      const dir = VIRTUAL_FS[cwdRef.current] ?? VIRTUAL_FS["~"];
      pool = Object.keys(dir.files);
    }
    const matches = pool.filter((item) => item.toLowerCase().startsWith(argPrefix));
    const suffix = matches.length > 0 ? matches[0].slice(argPrefix.length) : "";
    return { suffix, matches };
  }, []);

  const updateInput = useCallback(
    (next: string) => {
      setInputValue(next);
      setGhostSuffix(computeAutocomplete(next).suffix);
    },
    [computeAutocomplete]
  );

  const executeCommand = useCallback(
    (rawInput: string, opts?: { skipHash?: boolean }) => {
      const trimmed = rawInput.trim();
      const block = document.createElement("div");

      const echoRow = document.createElement("div");
      const promptSpan = document.createElement("span");
      promptSpan.className = "cli-tone-prompt";
      promptSpan.textContent = "sathvik@portfolio:~$ ";
      echoRow.appendChild(promptSpan);
      echoRow.appendChild(document.createTextNode(rawInput));
      block.appendChild(echoRow);

      if (!trimmed) {
        appendBlock(block);
        return;
      }

      const nextHist = [trimmed, ...historyRef.current.filter((h) => h !== trimmed)].slice(0, 50);
      historyRef.current = nextHist;
      historyIdxRef.current = -1;
      try {
        sessionStorage.setItem(HISTORY_KEY, JSON.stringify(nextHist));
      } catch {
        // Ignore storage errors
      }

      const tokens = tokenizeArgs(trimmed);
      const cmdToken = tokens[0] ?? "";
      const cmdLower = cmdToken.toLowerCase();
      const args = tokens.slice(1);
      const rawArgs = trimmed.slice(cmdToken.length).trim();

      // Subtle Stark Easter egg
      if (cmdLower === "jarvis" || cmdLower === "friday") {
        const line = document.createElement("div");
        line.className = "cli-tone-ok";
        line.textContent =
          cmdLower === "jarvis"
            ? "At your service, sir. All RAG indexes nominal. Try `projects` or `skills`."
            : "Online and standing by. Retrieval pipeline running at 90.6% Top-3 accuracy.";
        block.appendChild(line);
        appendBlock(block);
        setBotState("happy");
        window.setTimeout(() => setBotState("idle"), 1200);
        return;
      }

      const def = findCommand(cmdToken);
      const fallbackRoute = CHIP_ROUTE_FALLBACK[cmdLower];

      if (!def) {
        // If it's a known nav chip word even without registry entry, still route cleanly
        if (fallbackRoute) {
          const navLine = document.createElement("div");
          navLine.className = "cli-tone-ok";
          navLine.textContent = `→ navigating to ${fallbackRoute}...`;
          block.appendChild(navLine);
          appendBlock(block);
          setBotState("routing");
          window.setTimeout(() => navigate(fallbackRoute), 200);
          return;
        }

        const closest = suggestClosestCommand(cmdToken);
        const errLine = document.createElement("div");
        errLine.className = "cli-tone-error";
        errLine.appendChild(document.createTextNode(`command not found: ${cmdToken}. `));
        if (closest) {
          errLine.appendChild(document.createTextNode("Did you mean "));
          const suggestBtn = document.createElement("button");
          suggestBtn.type = "button";
          suggestBtn.className = "cli-inline-cmd";
          suggestBtn.textContent = closest;
          suggestBtn.addEventListener("click", () => executeCommand(closest));
          errLine.appendChild(suggestBtn);
          errLine.appendChild(document.createTextNode("?"));
        }
        block.appendChild(errLine);
        appendBlock(block);
        setBotState("confused");
        window.setTimeout(() => setBotState("idle"), 1300);
        return;
      }

      if (def.focusNodes?.length) {
        window.dispatchEvent(new CustomEvent("ai-network-highlight", { detail: def.focusNodes }));
      }

      if (!opts?.skipHash && def.name !== "clear") {
        window.history.replaceState(null, "", `#/${def.name}`);
      }

      const runRender = () => {
        const result = def.run({
          args,
          rawArgs,
          history: historyRef.current,
          cwd: cwdRef.current,
          setCwd: (next) => {
            cwdRef.current = next;
          },
          clear: () => {
            if (outputRef.current) outputRef.current.innerHTML = "";
            blockCountRef.current = 0;
          },
          navigate,
          openResume: () => {
            onOpenResume?.();
            window.dispatchEvent(new Event("open-resume-modal"));
          },
          highlightContactChip: () => {
            setHighlightContact(true);
            window.setTimeout(() => setHighlightContact(false), 2600);
          },
          setTheme: (mode) => {
            document.documentElement.classList.toggle("dark", mode === "dark");
            try {
              localStorage.setItem("theme", mode);
            } catch {
              // Ignore
            }
          },
        });

        if (def.name === "clear") {
          setBotState("happy");
          window.setTimeout(() => setBotState("idle"), 800);
          return;
        }

        const frag = document.createDocumentFragment();
        const cleanups: (() => void)[] = [];

        result.entries.forEach((entry) => {
          if (entry.kind === "line") {
            const lineEl = document.createElement("div");
            lineEl.className =
              entry.tone === "error"
                ? "cli-tone-error"
                : entry.tone === "ok"
                  ? "cli-tone-ok"
                  : entry.tone === "muted"
                    ? "cli-tone-muted"
                    : "cli-tone-normal";

            if (entry.stream) {
              cleanups.push(
                streamTextInto(lineEl, entry.text, () => {
                  lineEl.textContent = "";
                  lineEl.appendChild(buildRichTextFragment(entry.text, (c) => executeCommand(c)));
                })
              );
            } else {
              lineEl.appendChild(buildRichTextFragment(entry.text, (c) => executeCommand(c)));
            }
            frag.appendChild(lineEl);
          } else if (entry.kind === "row") {
            const rowEl = document.createElement("div");
            rowEl.className = "flex flex-wrap items-center gap-2";
            const lbl = document.createElement("span");
            lbl.className = "cli-tone-muted";
            lbl.textContent = entry.label;
            rowEl.appendChild(lbl);

            if (entry.url) {
              const a = document.createElement("a");
              a.href = entry.url;
              if (!entry.url.startsWith("mailto:")) {
                a.target = "_blank";
                a.rel = "noopener noreferrer";
              }
              a.className = "cli-inline-link";
              a.textContent = entry.value;
              rowEl.appendChild(a);
            } else {
              rowEl.appendChild(document.createTextNode(entry.value));
            }

            if (entry.copyValue) {
              const copyBtn = document.createElement("button");
              copyBtn.type = "button";
              copyBtn.className =
                "border border-[var(--term-border)] px-1.5 py-0 text-[10px] text-[var(--term-muted)] hover:border-[var(--term-accent)] hover:text-[var(--term-ink)]";
              copyBtn.textContent = "copy";
              copyBtn.addEventListener("click", () => {
                void navigator.clipboard?.writeText(entry.copyValue!);
                copyBtn.textContent = "copied!";
                copyBtn.classList.add("cli-tone-ok");
                window.setTimeout(() => {
                  copyBtn.textContent = "copy";
                  copyBtn.classList.remove("cli-tone-ok");
                }, 1400);
              });
              rowEl.appendChild(copyBtn);
            }
            frag.appendChild(rowEl);
          } else if (entry.kind === "benchmark") {
            entry.metrics.forEach((m) => {
              const row = document.createElement("div");
              const barSpan = document.createElement("span");
              barSpan.className = "cli-tone-ok";
              row.textContent = `${m.label} `;
              row.appendChild(barSpan);
              const metaSpan = document.createElement("span");
              metaSpan.className = "cli-tone-muted";
              metaSpan.textContent = ` ${m.display} (${m.detail})`;
              row.appendChild(metaSpan);
              frag.appendChild(row);

              if (reducedMotion) {
                const filled = Math.round((m.targetPct / 100) * 14);
                barSpan.textContent = `${"█".repeat(filled)}${"░".repeat(14 - filled)}`;
              } else {
                let elapsed = 0;
                const stop = subscribeFrame((dt) => {
                  elapsed += dt;
                  const t = Math.min(1, elapsed / 0.8);
                  const eased = 1 - Math.pow(1 - t, 3);
                  const filled = Math.round(((m.targetPct * eased) / 100) * 14);
                  barSpan.textContent = `${"█".repeat(filled)}${"░".repeat(14 - filled)}`;
                  if (t >= 1) stop();
                });
                cleanups.push(stop);
              }
            });
          } else if (entry.kind === "neofetch") {
            const grid = document.createElement("div");
            grid.className = "grid grid-cols-[auto_1fr] gap-4 py-1";
            const pre = document.createElement("pre");
            pre.className = "cli-tone-prompt leading-tight";
            pre.textContent = entry.ascii.join("\n");
            const specsBox = document.createElement("div");
            entry.specs.forEach(([k, v]) => {
              const r = document.createElement("div");
              const ks = document.createElement("span");
              ks.className = "cli-tone-ok";
              ks.textContent = `${k.padEnd(7, " ")}: `;
              r.appendChild(ks);
              r.appendChild(document.createTextNode(v));
              specsBox.appendChild(r);
            });
            grid.appendChild(pre);
            grid.appendChild(specsBox);
            frag.appendChild(grid);
          }
        });

        block.appendChild(frag);
        scrollToBottom(false);

        setBotState(result.ok === false ? "confused" : "happy");
        window.setTimeout(() => setBotState("idle"), 1100);

        const targetRoute = result.routeTo ?? fallbackRoute;
        if (targetRoute) {
          setBotState("routing");
          window.setTimeout(() => {
            navigate(targetRoute);
          }, 260);
        }

        abortTaskRef.current = () => cleanups.forEach((fn) => fn());
      };

      const latency = reducedMotion ? 0 : (def.latencyMs ?? 0);
      if (latency > 0) {
        setBotState("thinking");
        const spinnerEl = document.createElement("div");
        spinnerEl.className = "cli-tone-muted";
        block.appendChild(spinnerEl);
        appendBlock(block);

        let elapsed = 0;
        let frameIdx = 0;
        const stopSpin = subscribeFrame((dt) => {
          elapsed += dt;
          frameIdx = Math.floor(elapsed * 16) % BRAILLE_FRAMES.length;
          spinnerEl.textContent = `${BRAILLE_FRAMES[frameIdx]} running ${def.name}...`;
          if (elapsed * 1000 >= latency) {
            stopSpin();
            spinnerEl.remove();
            abortTaskRef.current = null;
            runRender();
          }
        });
        abortTaskRef.current = () => {
          stopSpin();
          spinnerEl.textContent = "^C interrupted";
          spinnerEl.className = "cli-tone-error";
          setBotState("idle");
        };
      } else {
        appendBlock(block);
        runRender();
      }
    },
    [appendBlock, buildRichTextFragment, navigate, onOpenResume, reducedMotion, scrollToBottom, streamTextInto]
  );

  const runChipCommand = useCallback(
    (cmd: string) => {
      if (isBusyRef.current) return;
      isBusyRef.current = true;
      abortTaskRef.current?.();
      setBotState("listening");

      if (reducedMotion) {
        updateInput("");
        isBusyRef.current = false;
        executeCommand(cmd);
        return;
      }

      let idx = 0;
      let elapsed = 0;
      const stopType = subscribeFrame((dt) => {
        elapsed += dt;
        if (elapsed < 0.025) return;
        elapsed = 0;
        idx += 1;
        updateInput(cmd.slice(0, idx));
        if (idx >= cmd.length) {
          stopType();
          window.setTimeout(() => {
            updateInput("");
            isBusyRef.current = false;
            executeCommand(cmd);
          }, 60);
        }
      });

      abortTaskRef.current = () => {
        stopType();
        updateInput("");
        isBusyRef.current = false;
        setBotState("idle");
      };
    },
    [executeCommand, reducedMotion, updateInput]
  );

  useEffect(() => {
    const out = outputRef.current;
    if (!out) return;
    out.innerHTML = "";
    blockCountRef.current = 0;

    const alreadyBooted = sessionStorage.getItem(BOOT_SEEN_KEY) === "1";
    const hashCmd = window.location.hash.startsWith("#/")
      ? window.location.hash.slice(2).trim().split(/[?#]/)[0]
      : "";

    const finishBoot = () => {
      try {
        sessionStorage.setItem(BOOT_SEEN_KEY, "1");
      } catch {
        // Ignore
      }
      if (hashCmd && findCommand(hashCmd)) {
        executeCommand(hashCmd, { skipHash: true });
      }
    };

    const printInstant = () => {
      const frag = document.createDocumentFragment();
      BOOT_LINES.forEach((b) => {
        const row = document.createElement("div");
        row.className = `cli-block ${b.muted ? "cli-tone-muted" : "cli-tone-normal"}`;
        row.textContent = b.prefix;
        if (b.status) {
          const ok = document.createElement("span");
          ok.className = "cli-tone-ok";
          ok.textContent = b.status;
          row.appendChild(ok);
        }
        frag.appendChild(row);
        blockCountRef.current += 1;
      });
      out.appendChild(frag);
      scrollToBottom(true);
      finishBoot();
    };

    if (reducedMotion || alreadyBooted) {
      printInstant();
      return;
    }

    let lineIdx = 0;
    let elapsed = 0;
    let skipped = false;
    let pendingStatusSpan: HTMLSpanElement | null = null;

    const skipBoot = () => {
      if (skipped) return;
      skipped = true;
      unsubscribe();
      out.innerHTML = "";
      blockCountRef.current = 0;
      printInstant();
    };

    const unsubscribe = subscribeFrame((dt) => {
      if (skipped) return;
      elapsed += dt;
      if (elapsed < 0.12) return;
      elapsed = 0;

      if (pendingStatusSpan) {
        pendingStatusSpan.className = "cli-tone-ok";
        pendingStatusSpan.textContent = "ok";
        pendingStatusSpan = null;
        lineIdx += 1;
        if (lineIdx >= BOOT_LINES.length) {
          unsubscribe();
          finishBoot();
        }
        return;
      }

      const item = BOOT_LINES[lineIdx];
      if (!item) {
        unsubscribe();
        finishBoot();
        return;
      }

      const row = document.createElement("div");
      row.className = item.muted ? "cli-tone-muted" : "cli-tone-normal";
      row.textContent = item.prefix;

      if (item.status) {
        const statusSpan = document.createElement("span");
        statusSpan.className = "cli-tone-muted";
        statusSpan.textContent = "...";
        row.appendChild(statusSpan);
        pendingStatusSpan = statusSpan;
      } else {
        lineIdx += 1;
      }

      appendBlock(row);
      if (!pendingStatusSpan && lineIdx >= BOOT_LINES.length) {
        unsubscribe();
        finishBoot();
      }
    });

    window.addEventListener("keydown", skipBoot, { once: true });
    shellRef.current?.addEventListener("pointerdown", skipBoot, { once: true });

    return () => {
      unsubscribe();
      window.removeEventListener("keydown", skipBoot);
    };
  }, [appendBlock, executeCommand, reducedMotion, scrollToBottom]);

  useEffect(() => {
    const focusTerminal = (e?: Event) => {
      const detail = (e as CustomEvent<{ prefill?: string }> | undefined)?.detail;
      shellRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      inputRef.current?.focus();
      setBotState("listening");
      if (detail?.prefill) updateInput(detail.prefill);
    };

    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusTerminal();
      }
    };

    window.addEventListener("keydown", onGlobalKey);
    window.addEventListener("focus-cli-terminal", focusTerminal);
    return () => {
      window.removeEventListener("keydown", onGlobalKey);
      window.removeEventListener("focus-cli-terminal", focusTerminal);
    };
  }, [reducedMotion, updateInput]);

  useEffect(() => {
    if (!isTouchDevice || !window.visualViewport) return;
    const onViewportResize = () => {
      if (document.activeElement === inputRef.current) {
        promptRowRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    };
    window.visualViewport.addEventListener("resize", onViewportResize);
    return () => window.visualViewport?.removeEventListener("resize", onViewportResize);
  }, [isTouchDevice]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      abortTaskRef.current?.();
      abortTaskRef.current = null;
      commandQueueRef.current = [];
      const cancelBlock = document.createElement("div");
      cancelBlock.className = "cli-tone-muted";
      cancelBlock.textContent = `sathvik@portfolio:~$ ${inputValue}^C`;
      appendBlock(cancelBlock);
      updateInput("");
      setBotState("idle");
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      if (outputRef.current) outputRef.current.innerHTML = "";
      blockCountRef.current = 0;
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "u") {
      e.preventDefault();
      updateInput("");
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      inputRef.current?.blur();
      setBotState("idle");
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const { suffix, matches } = computeAutocomplete(inputValue);
      const now = performance.now();
      if (now - lastTabTimeRef.current < 420 && matches.length > 1) {
        const listBlock = document.createElement("div");
        listBlock.className = "cli-tone-muted";
        listBlock.textContent = matches.join("   ");
        appendBlock(listBlock);
      } else if (suffix) {
        updateInput(inputValue + suffix);
      }
      lastTabTimeRef.current = now;
      return;
    }

    if (e.key === "ArrowRight" && ghostSuffix && inputRef.current?.selectionStart === inputValue.length) {
      e.preventDefault();
      updateInput(inputValue + ghostSuffix);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const hist = historyRef.current;
      if (hist.length === 0) return;
      const nextIdx = Math.min(historyIdxRef.current + 1, hist.length - 1);
      historyIdxRef.current = nextIdx;
      updateInput(hist[nextIdx]);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = Math.max(historyIdxRef.current - 1, -1);
      historyIdxRef.current = nextIdx;
      updateInput(nextIdx === -1 ? "" : historyRef.current[nextIdx] ?? "");
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = inputValue;
      updateInput("");
      executeCommand(cmd);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    if (!pasted.includes("\n")) return;
    e.preventDefault();
    const lines = pasted
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    commandQueueRef.current.push(...lines);
    const drain = () => {
      const next = commandQueueRef.current.shift();
      if (!next) return;
      executeCommand(next);
      if (commandQueueRef.current.length > 0) {
        window.setTimeout(drain, 180);
      }
    };
    drain();
  };

  const handleProximity = useCallback((near: boolean) => {
    setBotState((curr) => {
      if (near && curr === "sleepy") return "active";
      if (!near && curr === "active") return "sleepy";
      return curr;
    });
  }, []);

  return (
    <div
      ref={shellRef}
      className="cli-shell min-w-0 overflow-hidden border-2 border-[var(--ink)] p-3.5 shadow-[5px_5px_0px_var(--accent)] sm:p-4"
    >
      {/* Clean top window bar */}
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--term-border)] pb-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 bg-[var(--accent)]" />
            <span className="h-2.5 w-2.5 border border-[var(--term-accent)]" />
            <span className="h-2.5 w-2.5 border border-[var(--term-muted)]" />
          </div>
          <span className="truncate text-[11px] text-[var(--term-muted)]">
            sathvik@portfolio: ~
          </span>
        </div>
        <span className="shrink-0 text-[10px] tracking-[0.14em] text-[var(--term-accent)]">
          MK.26 // ONLINE
        </span>
      </div>

      {/* Dedicated avatar banner row so it never overflows the title bar */}
      <div className="mb-3 flex items-center justify-center overflow-hidden border border-[var(--term-border)] bg-[var(--term-surface)] px-3 py-2">
        <DeveloperCharacter
          state={botState}
          onPoke={() => setBotState((s) => (s === "sleepy" ? "idle" : s))}
          onProximityChange={handleProximity}
        />
      </div>

      <div className="relative">
        <div
          ref={outputRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          onScroll={handleOutputScroll}
          className="cli-output pr-1"
        />

        {showJumpPill && (
          <button
            type="button"
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-1.5 right-2 cursor-pointer border border-[var(--term-accent)] bg-[var(--term-bg)]/95 px-2.5 py-0.5 text-[10px] text-[var(--term-ink)] shadow-[2px_2px_0px_var(--accent)] hover:bg-[var(--accent)] hover:text-[#fff0dc]"
          >
            jump to latest ↓
          </button>
        )}
      </div>

      <form
        ref={promptRowRef}
        onSubmit={(e) => {
          e.preventDefault();
          const cmd = inputValue;
          updateInput("");
          executeCommand(cmd);
        }}
        onClick={() => inputRef.current?.focus()}
        className="cli-prompt-row mt-2.5 cursor-text border-t border-[var(--term-border)] pt-2.5"
      >
        <span className="cli-tone-prompt mr-1.5 shrink-0 select-none">sathvik@portfolio:~$</span>
        <div className="cli-input-stack">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => {
              updateInput(e.target.value);
              setBotState("listening");
            }}
            onFocus={() => setBotState((s) => (s === "sleepy" ? "idle" : s))}
            onBlur={() => setBotState((s) => (s === "listening" ? "idle" : s))}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            aria-label="Terminal command input"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="cli-real-input"
          />
          <div className="cli-mirror-layer" aria-hidden="true">
            <span className="cli-mirror-typed">{inputValue}</span>
            <span className="cli-block-cursor" />
            {ghostSuffix && <span className="cli-ghost-text">{ghostSuffix}</span>}
          </div>
        </div>
      </form>

      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
        {CHIP_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runChipCommand(cmd)}
            className={`min-h-[38px] shrink-0 cursor-pointer border border-[var(--term-border)] bg-[var(--term-surface)] px-3 text-[11px] text-[var(--term-ink)] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--term-accent)] hover:bg-[var(--accent)] hover:text-[#fff0dc] active:scale-95 ${
              cmd === "contact" && highlightContact ? "cli-chip-highlight" : ""
            }`}
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Terminal;
