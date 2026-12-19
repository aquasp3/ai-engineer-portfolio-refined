import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BOOT_LINES,
  CHIP_COMMANDS,
  COMMAND_REGISTRY,
  findCommand,
  suggestClosestCommand,
} from "@/data/commands.data";
import type { CharacterState } from "@/components/DeveloperCharacter";

export type BotState = CharacterState;

const HISTORY_KEY = "sathvik_cli_history_v2";
const MAX_BLOCKS = 40;

const Terminal = ({
  onOpenResume,
  onBotStateChange,
}: {
  onOpenResume?: () => void;
  onBotStateChange?: (state: BotState) => void;
}) => {
  const navigate = useNavigate();
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const blockCountRef = useRef(0);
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
  const routingRef = useRef(false);

  const [inputValue, setInputValue] = useState("");
  const [ghostSuffix, setGhostSuffix] = useState("");

  const setBotState = useCallback(
    (next: BotState) => {
      onBotStateChange?.(next);
      window.dispatchEvent(new CustomEvent("ai-bot-state", { detail: next }));
    },
    [onBotStateChange]
  );

  const scrollToBottom = useCallback(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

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
      scrollToBottom();
    },
    [scrollToBottom]
  );

  const computeAutocomplete = useCallback((val: string): string => {
    if (!val) return "";
    const parts = val.split(/\s+/);
    if (parts.length === 1) {
      const prefix = parts[0].toLowerCase();
      const pool = [...COMMAND_REGISTRY.map((c) => c.name), "jarvis", "friday"];
      const match = pool.find((n) => n.startsWith(prefix));
      return match ? match.slice(prefix.length) : "";
    }
    if (parts[0].toLowerCase() === "theme") {
      const argPrefix = parts[1].toLowerCase();
      const match = ["dark", "light"].find((m) => m.startsWith(argPrefix));
      return match ? match.slice(argPrefix.length) : "";
    }
    return "";
  }, []);

  const updateInput = useCallback(
    (next: string) => {
      setInputValue(next);
      setGhostSuffix(computeAutocomplete(next));
    },
    [computeAutocomplete]
  );

  const scrollToAbout = useCallback(() => {
    const target = document.getElementById("about") ?? document.getElementById("featured");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      navigate("/");
    }
  }, [navigate]);

  const executeCommand = useCallback(
    (rawInput: string) => {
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

      const nextHist = [trimmed, ...historyRef.current.filter((h) => h !== trimmed)].slice(0, 30);
      historyRef.current = nextHist;
      historyIdxRef.current = -1;
      try {
        sessionStorage.setItem(HISTORY_KEY, JSON.stringify(nextHist));
      } catch {
        // ignore storage restrictions
      }

      const parts = trimmed.split(/\s+/);
      const cmdToken = parts[0] ?? "";
      const cmdLower = cmdToken.toLowerCase();
      const args = parts.slice(1);
      const rawArgs = trimmed.slice(cmdToken.length).trim();

      if (cmdLower === "jarvis" || cmdLower === "friday") {
        const line = document.createElement("div");
        line.className = "cli-tone-ok";
        line.textContent =
          cmdLower === "jarvis"
            ? "At your service. All RAG indexes nominal."
            : "Online and standing by. Top-3 RAG accuracy: 0.906.";
        block.appendChild(line);
        appendBlock(block);
        setBotState("happy");
        window.setTimeout(() => setBotState("idle"), 1100);
        return;
      }

      const def = findCommand(cmdToken);
      if (!def) {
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
        window.setTimeout(() => setBotState("idle"), 1200);
        return;
      }

      if (def.focusNodes?.length) {
        window.dispatchEvent(new CustomEvent("ai-network-highlight", { detail: def.focusNodes }));
      }

      const result = def.run({
        args,
        rawArgs,
        history: historyRef.current,
        clear: () => {
          if (outputRef.current) outputRef.current.innerHTML = "";
          blockCountRef.current = 0;
        },
        navigate,
        openResume: () => {
          onOpenResume?.();
          window.dispatchEvent(new Event("open-resume-modal"));
        },
        setTheme: (mode) => {
          document.documentElement.classList.toggle("dark", mode === "dark");
          try {
            localStorage.setItem("theme", mode);
          } catch {
            // ignore storage restrictions
          }
        },
        scrollToAbout,
      });

      if (def.name === "clear") {
        setBotState("happy");
        window.setTimeout(() => setBotState("idle"), 800);
        return;
      }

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
          lineEl.textContent = entry.text;
          block.appendChild(lineEl);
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
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.className = "cli-inline-link";
            a.textContent = entry.value;
            rowEl.appendChild(a);
          } else {
            rowEl.appendChild(document.createTextNode(entry.value));
          }
          block.appendChild(rowEl);
        }
      });

      appendBlock(block);

      if (result.routeTo) {
        if (routingRef.current) return;
        routingRef.current = true;
        setBotState("routing");
        window.setTimeout(() => {
          navigate(result.routeTo!);
          routingRef.current = false;
          setBotState("happy");
        }, 120);
      } else {
        setBotState(result.ok === false ? "confused" : "happy");
        window.setTimeout(() => setBotState("idle"), 1100);
      }
    },
    [appendBlock, navigate, onOpenResume, scrollToAbout, setBotState]
  );

  // Max 2 instant boot lines
  useEffect(() => {
    const out = outputRef.current;
    if (!out) return;
    out.innerHTML = "";
    blockCountRef.current = 0;

    BOOT_LINES.slice(0, 2).forEach((b) => {
      const row = document.createElement("div");
      row.className = `cli-block ${b.muted ? "cli-tone-muted" : "cli-tone-normal"}`;
      row.textContent = b.prefix;
      if (b.status) {
        const ok = document.createElement("span");
        ok.className = "cli-tone-ok";
        ok.textContent = b.status;
        row.appendChild(ok);
      }
      out.appendChild(row);
      blockCountRef.current += 1;
    });
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      if (outputRef.current) outputRef.current.innerHTML = "";
      blockCountRef.current = 0;
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      inputRef.current?.blur();
      setBotState("idle");
      return;
    }

    if (e.key === "Tab" && ghostSuffix) {
      e.preventDefault();
      updateInput(inputValue + ghostSuffix);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const hist = historyRef.current;
      if (!hist.length) return;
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
      if (routingRef.current) return;
      const cmd = inputValue;
      updateInput("");
      executeCommand(cmd);
    }
  };

  return (
    <div className="cli-shell min-w-0 overflow-hidden border-2 border-[var(--border)] shadow-[5px_5px_0_var(--accent)]">
      {/* Slim 36px window bar */}
      <div className="flex h-9 items-center justify-between gap-2 border-b border-[var(--term-border)] bg-[var(--term-surface)] px-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 bg-[var(--accent)]" />
            <span className="h-2 w-2 border border-[var(--term-accent)]" />
            <span className="h-2 w-2 border border-[var(--term-muted)]" />
          </div>
          <span className="truncate font-mono text-[11px] text-[var(--term-muted)]">
            sathvik@portfolio: ~
          </span>
        </div>
        <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[var(--term-accent)]">
          MK.26 // ONLINE
        </span>
      </div>

      <div className="p-3.5 sm:p-4">
        <div
          ref={outputRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          className="cli-output min-h-[104px] pr-1"
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (routingRef.current) return;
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
              onFocus={() => setBotState("idle")}
              onBlur={() => setBotState("idle")}
              onKeyDown={handleKeyDown}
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

        <div className="mt-3 grid grid-cols-3 gap-2">
          {CHIP_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => executeCommand(cmd)}
              className="min-h-[36px] cursor-pointer border border-[var(--term-border)] bg-[var(--term-surface)] px-2 font-mono text-[11px] text-[var(--term-ink)] transition-colors duration-[var(--d-fast)] hover:border-[var(--term-accent)] hover:bg-[var(--accent)] hover:text-[#FFF0DC] active:scale-95"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Terminal;
