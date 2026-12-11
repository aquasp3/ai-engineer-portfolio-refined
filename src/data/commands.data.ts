export type OutputTone = "normal" | "muted" | "error" | "ok" | "prompt";

export type OutputEntry =
  | { kind: "line"; text: string; tone?: OutputTone; stream?: boolean }
  | { kind: "row"; label: string; value: string; url?: string; copyValue?: string; tone?: OutputTone }
  | { kind: "benchmark"; metrics: { label: string; display: string; targetPct: number; detail: string }[] }
  | { kind: "neofetch"; ascii: string[]; specs: [string, string][] };

export type CommandContext = {
  args: string[];
  rawArgs: string;
  history: string[];
  cwd: string;
  setCwd: (next: string) => void;
  clear: () => void;
  navigate: (path: string) => void;
  openResume: () => void;
  highlightContactChip: () => void;
  setTheme: (mode: "dark" | "light") => void;
};

export type CommandResult = {
  entries: OutputEntry[];
  ok?: boolean;
  routeTo?: string;
};

export type CommandDef = {
  name: string;
  aliases: string[];
  desc: string;
  usage?: string;
  latencyMs?: number;
  focusNodes?: string[];
  run: (ctx: CommandContext) => CommandResult;
};

export const CONTACT_INFO = {
  email: "sathvikkonduri14@gmail.com",
  mailto: "mailto:sathvikkonduri14@gmail.com",
  github: "https://github.com/aquasp3",
  linkedin: "https://www.linkedin.com/in/sathvik-konduri",
  medium: "https://medium.com/@sathvikkonduri14",
  resume: "/Sathvik-Konduri-Resume.pdf",
};

export const TERMINAL_PROJECTS = [
  {
    slug: "deccan-faq-search",
    title: "Hybrid Semantic FAQ Search Engine",
    metric: "0.906 Top-3 Acc · 81.2% OOS Rejection",
    problem: "Keyword search misses paraphrased banking queries and hallucinates on out-of-scope questions.",
    approach: "TF-IDF + BAAI/bge-small-en-v1.5 FAISS retrieval with ms-marco-MiniLM cross-encoder re-ranking in FastAPI.",
    stack: ["Python", "FAISS", "Sentence Transformers", "FastAPI"],
    github: "https://github.com/aquasp3/deccan-faq-search",
  },
  {
    slug: "er-cctv-queue-monitor",
    title: "PULSE ER Crowd Forecasting Pipeline",
    metric: "60-min Surge Horizon",
    problem: "Emergency departments lack early warning before waiting-room overcrowding spikes.",
    approach: "YOLOv8 real-time person detection feeding a GRU/LSTM time-series forecaster with a Streamlit dashboard.",
    stack: ["YOLOv8", "PyTorch", "GRU/LSTM", "Streamlit"],
    github: "https://github.com/aquasp3",
  },
  {
    slug: "fastspeech2-dual-tts-english-telugu",
    title: "Bilingual English & Telugu Neural TTS",
    metric: "Dual-Language Inference on 8GB VRAM",
    problem: "Regional Indian voice assistants struggle with natural code-switched English and Telugu prosody.",
    approach: "Trained a dual-language FastSpeech 2 acoustic pipeline optimized for local RTX 3050 GPU inference.",
    stack: ["PyTorch", "FastSpeech 2", "DSP", "Python"],
    github: "https://github.com/aquasp3/fastspeech2-dual-tts-english-telugu",
  },
  {
    slug: "rag-billing-assistant-hitl",
    title: "Local RAG SaaS Billing & Refund Assistant",
    metric: "Zero External API Cost · HITL Guardrails",
    problem: "Automated refund agents risk unauthorized payouts without deterministic policy routing.",
    approach: "LangGraph intent router + ChromaDB vector search + local Ollama (phi3:mini) with human-in-the-loop checkpoints.",
    stack: ["LangGraph", "LangChain", "ChromaDB", "Ollama"],
    github: "https://github.com/aquasp3/rag-billing-assistant-hitl",
  },
];

export const TERMINAL_SKILLS = [
  { area: "ML & Retrieval", pct: 92, items: ["PyTorch", "Scikit-Learn", "FAISS", "ChromaDB", "RAG"] },
  { area: "NLP & Speech", pct: 89, items: ["LangChain", "LangGraph", "Ollama", "FastSpeech 2", "NER"] },
  { area: "Computer Vision", pct: 86, items: ["YOLOv8", "OpenCV", "Time-Series GRU/LSTM"] },
  { area: "Backend & APIs", pct: 90, items: ["Python", "FastAPI", "SQL", "Pydantic", "REST"] },
  { area: "Tooling & UI", pct: 85, items: ["Git", "React", "TypeScript", "Tailwind", "Streamlit"] },
];

export const TERMINAL_EXPERIENCE = [
  { period: "Nov 2026", role: "Speech Processing Lab Eval Task", org: "IIIT Hyderabad", impact: "Built & trained bilingual English/Telugu FastSpeech 2 TTS pipeline." },
  { period: "May 2026", role: "Research Intern (I-SURE)", org: "University of Hyderabad", impact: "Selected for summer AI/ML research cohort." },
  { period: "2026", role: "Vice President", org: "Street Cause MCET", impact: "Led 10+ student volunteers executing social impact initiatives." },
  { period: "Apr–Jun 2025", role: "Machine Learning Intern", org: "Internship.com", impact: "Improved regression & classification accuracy by 12% via feature engineering." },
];

export const TERMINAL_BLOGS = [
  { date: "Aug 2026", title: "Designing a Medical Appointment REST API with FastAPI & Pydantic (Part 1 & 2)", url: "https://medium.com/@sathvikkonduri14" },
  { date: "May 2026", title: "Building Local-First RAG Workflows with LangGraph, ChromaDB & Ollama", url: "https://medium.com/@sathvikkonduri14" },
  { date: "Apr 2026", title: "Fine-Tuning Transformers for Token Classification on CoNLL-2003", url: "https://medium.com/@sathvikkonduri14" },
];

export const BOOT_LINES = [
  { prefix: "> initializing node sathvik-konduri ", status: "ok" },
  { prefix: "> mounting retrieval index (FAISS) ", status: "ok" },
  { prefix: "> shipped: 0.906 Top-3 RAG", status: "" },
  { prefix: "> shipped: 60-min ER forecast", status: "" },
  { prefix: "> shipped: EN/TE speech (TTS)", status: "" },
  { prefix: "> ready. type `help` or tap a chip.", status: "", muted: true },
];

export const CHIP_COMMANDS = ["projects", "skills", "experience", "blogs", "about", "contact"] as const;

export const VIRTUAL_FS: Record<string, { dirs: string[]; files: Record<string, string> }> = {
  "~": {
    dirs: ["projects", "skills", "blog"],
    files: {
      "about.txt":
        "Sathvik Konduri — Final-year B.Tech CS (AI & ML) in Hyderabad. Focused on low-latency RAG, computer vision forecasting, and bilingual speech synthesis.",
      "resume.pdf": `Binary PDF (${CONTACT_INFO.resume}) — run \`resume\` to download.`,
    },
  },
  "~/projects": {
    dirs: [],
    files: Object.fromEntries(TERMINAL_PROJECTS.map((p) => [`${p.slug}.md`, `${p.title} (${p.metric}): ${p.problem}`])),
  },
  "~/skills": {
    dirs: [],
    files: Object.fromEntries(TERMINAL_SKILLS.map((g) => [`${g.area.toLowerCase().replace(/[^a-z]+/g, "-")}.json`, g.items.join(", ")])),
  },
  "~/blog": {
    dirs: [],
    files: Object.fromEntries(TERMINAL_BLOGS.map((b, i) => [`0${i + 1}-post.md`, `${b.title} (${b.date})`])),
  },
};

const renderBar = (pct: number, width = 14) => {
  const filled = Math.round((pct / 100) * width);
  return `${"█".repeat(filled)}${"░".repeat(Math.max(0, width - filled))}`;
};

export const COMMAND_REGISTRY: CommandDef[] = [
  {
    name: "help",
    aliases: ["?", "commands"],
    desc: "List all available commands and descriptions",
    run: () => ({
      ok: true,
      entries: [
        { kind: "line", text: "COMMAND        DESCRIPTION", tone: "muted" },
        { kind: "line", text: "------------------------------------------------------------", tone: "muted" },
        ...COMMAND_REGISTRY.map((c) => ({
          kind: "line" as const,
          text: `${(c.usage || c.name).padEnd(15, " ")}${c.desc}`,
          tone: "normal" as const,
        })),
      ],
    }),
  },
  {
    name: "about",
    aliases: ["whoami"],
    desc: "Short bio, focus areas, and availability",
    focusNodes: ["PyTorch", "FAISS", "LangGraph"],
    run: () => ({
      ok: true,
      entries: [
        {
          kind: "line",
          text: "Sathvik Konduri — AI/ML Engineer (B.Tech CSE AI & ML, Hyderabad, 9.11 CGPA).",
          tone: "ok",
        },
        {
          kind: "line",
          text: "I build fast, benchmarked AI systems: hybrid RAG retrieval, CCTV crowd forecasting, and bilingual EN/TE speech synthesis.",
          stream: true,
        },
        { kind: "line", text: "Status: Open to full-time AI/ML & Forward-Deployed Engineer roles.", tone: "muted" },
      ],
    }),
  },
  {
    name: "projects",
    aliases: ["work"],
    desc: "Numbered list of shipped builds with metrics",
    latencyMs: 180,
    focusNodes: ["FAISS", "YOLOv8", "PyTorch", "FastAPI", "LangGraph"],
    run: () => ({
      ok: true,
      entries: [
        { kind: "line", text: "SHIPPED SYSTEMS (run `project <n|name>` for architecture):", tone: "muted" },
        ...TERMINAL_PROJECTS.map((p, idx) => ({
          kind: "line" as const,
          text: `[0${idx + 1}] ${p.title} — ${p.metric}`,
        })),
      ],
    }),
  },
  {
    name: "project",
    aliases: ["inspect"],
    usage: "project <n|name>",
    desc: "Detailed breakdown (problem, approach, stack, result, links)",
    latencyMs: 220,
    focusNodes: ["FAISS", "YOLOv8", "PyTorch", "FastAPI"],
    run: ({ args }) => {
      const query = args.join(" ").trim().toLowerCase();
      if (!query) {
        return {
          ok: false,
          entries: [{ kind: "line", text: 'usage: project <1..4 | slug | keyword> (e.g. project 1 or project "rag")', tone: "error" }],
        };
      }
      const indexMatch = /^\d+$/.test(query) ? TERMINAL_PROJECTS[Number(query) - 1] : undefined;
      const found =
        indexMatch ??
        TERMINAL_PROJECTS.find(
          (p) =>
            p.slug.toLowerCase().includes(query) ||
            p.title.toLowerCase().includes(query) ||
            p.stack.some((s) => s.toLowerCase().includes(query))
        );

      if (!found) {
        return {
          ok: false,
          entries: [{ kind: "line", text: `no project matching "${query}". Run \`projects\` to see 01–0${TERMINAL_PROJECTS.length}.`, tone: "error" }],
        };
      }

      return {
        ok: true,
        entries: [
          { kind: "line", text: `== ${found.title.toUpperCase()} ==`, tone: "ok" },
          { kind: "line", text: `problem : ${found.problem}` },
          { kind: "line", text: `approach: ${found.approach}` },
          { kind: "line", text: `stack   : ${found.stack.join(" · ")}` },
          { kind: "line", text: `result  : ${found.metric}`, tone: "ok" },
          { kind: "row", label: "repo    :", value: found.github, url: found.github },
        ],
      };
    },
  },
  {
    name: "skills",
    aliases: ["stack"],
    desc: "Grouped technical stack with block proficiency bars",
    latencyMs: 160,
    focusNodes: ["PyTorch", "FAISS", "NLP", "FastAPI", "YOLOv8", "LangGraph"],
    run: () => ({
      ok: true,
      entries: TERMINAL_SKILLS.flatMap((group) => [
        {
          kind: "line" as const,
          text: `${group.area.padEnd(18, " ")} ${renderBar(group.pct)} ${group.pct}%`,
          tone: "ok" as const,
        },
        { kind: "line" as const, text: `  ${group.items.join(" · ")}`, tone: "muted" as const },
      ]),
    }),
  },
  {
    name: "experience",
    aliases: ["exp", "timeline"],
    desc: "Internships, research tasks, and leadership timeline",
    latencyMs: 160,
    run: () => ({
      ok: true,
      entries: TERMINAL_EXPERIENCE.flatMap((item) => [
        { kind: "line" as const, text: `${item.period.padEnd(13, " ")} | ${item.role} @ ${item.org}`, tone: "ok" as const },
        { kind: "line" as const, text: `   └─ ${item.impact}`, tone: "normal" as const },
      ]),
    }),
  },
  {
    name: "blogs",
    aliases: ["articles", "writing"],
    desc: "Published engineering case studies (opens in new tab)",
    focusNodes: ["NLP", "FastAPI", "FAISS"],
    run: () => ({
      ok: true,
      entries: [
        { kind: "line", text: "ENGINEERING NOTES ON MEDIUM (click any title to open):", tone: "muted" },
        ...TERMINAL_BLOGS.map((b, i) => ({
          kind: "row" as const,
          label: `[0${i + 1}] ${b.date} ·`,
          value: b.title,
          url: b.url,
        })),
      ],
    }),
  },
  {
    name: "resume",
    aliases: ["cv"],
    desc: "Open resume preview & trigger PDF download",
    run: ({ openResume }) => {
      openResume();
      const link = document.createElement("a");
      link.href = CONTACT_INFO.resume;
      link.download = "Sathvik-Konduri-Resume.pdf";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return {
        ok: true,
        entries: [
          { kind: "line", text: "downloading Sathvik-Konduri-Resume.pdf ...", tone: "ok" },
          { kind: "row", label: "direct link:", value: CONTACT_INFO.resume, url: CONTACT_INFO.resume },
        ],
      };
    },
  },
  {
    name: "contact",
    aliases: ["links", "hire"],
    desc: "Email, GitHub, and LinkedIn with one-click copy",
    run: () => ({
      ok: true,
      entries: [
        { kind: "row", label: "email   :", value: CONTACT_INFO.email, url: CONTACT_INFO.mailto, copyValue: CONTACT_INFO.email },
        { kind: "row", label: "github  :", value: CONTACT_INFO.github, url: CONTACT_INFO.github, copyValue: CONTACT_INFO.github },
        { kind: "row", label: "linkedin:", value: CONTACT_INFO.linkedin, url: CONTACT_INFO.linkedin, copyValue: CONTACT_INFO.linkedin },
      ],
    }),
  },
  {
    name: "stats",
    aliases: ["benchmark", "metrics"],
    desc: "Animated benchmark bars for headline AI systems",
    latencyMs: 200,
    focusNodes: ["FAISS", "YOLOv8", "PyTorch"],
    run: () => ({
      ok: true,
      entries: [
        {
          kind: "benchmark",
          metrics: [
            { label: "Hybrid RAG Top-3 Acc", display: "0.906", targetPct: 91, detail: "81.2% OOS rejection · <90ms" },
            { label: "ER Crowd Horizon    ", display: "60 min", targetPct: 86, detail: "YOLOv8 + GRU/LSTM pipeline" },
            { label: "EN / TE Neural TTS  ", display: "Dual-Lang", targetPct: 84, detail: "FastSpeech 2 · RTX 3050" },
          ],
        },
      ],
    }),
  },
  {
    name: "neofetch",
    aliases: ["sysinfo"],
    desc: "ASCII core badge and system summary",
    run: () => ({
      ok: true,
      entries: [
        {
          kind: "neofetch",
          ascii: [
            "   ▄██████▄   ",
            "  ██ ▀██▀ ██  ",
            "  ██  ▀▀  ██  ",
            "   ▀██████▀   ",
            "    ▀████▀    ",
          ],
          specs: [
            ["host", "sathvik@portfolio"],
            ["role", "AI / ML Engineer"],
            ["loc", "Hyderabad, IN"],
            ["stack", "PyTorch · FastAPI · FAISS · LangGraph"],
            ["gpu", "RTX 3050 (8GB VRAM) + Local Ollama"],
            ["status", "ready // open to roles"],
          ],
        },
      ],
    }),
  },
  {
    name: "theme",
    aliases: [],
    usage: "theme <dark|light>",
    desc: "Switch site color theme",
    run: ({ args, setTheme }) => {
      const mode = args[0]?.toLowerCase();
      if (mode !== "dark" && mode !== "light") {
        return {
          ok: false,
          entries: [{ kind: "line", text: "usage: theme dark  or  theme light", tone: "error" }],
        };
      }
      setTheme(mode);
      return {
        ok: true,
        entries: [{ kind: "line", text: `theme switched to ${mode}.`, tone: "ok" }],
      };
    },
  },
  {
    name: "clear",
    aliases: ["cls"],
    desc: "Clear terminal output (or Ctrl+L)",
    run: ({ clear }) => {
      clear();
      return { ok: true, entries: [] };
    },
  },
  {
    name: "history",
    aliases: [],
    desc: "Show recent command history",
    run: ({ history }) => ({
      ok: true,
      entries:
        history.length === 0
          ? [{ kind: "line", text: "no commands in session history yet.", tone: "muted" }]
          : history.map((cmd, idx) => ({ kind: "line" as const, text: `${String(idx + 1).padStart(2, "0")}  ${cmd}` })),
    }),
  },
  {
    name: "echo",
    aliases: [],
    usage: "echo <text>",
    desc: "Print arguments back to stdout",
    run: ({ rawArgs }) => ({
      ok: true,
      entries: [{ kind: "line", text: rawArgs }],
    }),
  },
  {
    name: "date",
    aliases: [],
    desc: "Print current local date and time",
    run: () => ({
      ok: true,
      entries: [{ kind: "line", text: new Date().toString() }],
    }),
  },
  {
    name: "pwd",
    aliases: [],
    desc: "Print current virtual directory",
    run: ({ cwd }) => ({
      ok: true,
      entries: [{ kind: "line", text: cwd }],
    }),
  },
  {
    name: "ls",
    aliases: ["dir"],
    desc: "List files in virtual portfolio filesystem",
    run: ({ args, cwd }) => {
      const target = args[0] ? (args[0].startsWith("~") ? args[0] : `${cwd === "~" ? "~" : cwd}/${args[0]}`) : cwd;
      const node = VIRTUAL_FS[target];
      if (!node) {
        return {
          ok: false,
          entries: [{ kind: "line", text: `ls: cannot access '${args[0]}': No such file or directory`, tone: "error" }],
        };
      }
      const listing = [...node.dirs.map((d) => `${d}/`), ...Object.keys(node.files)].join("   ");
      return { ok: true, entries: [{ kind: "line", text: listing || "(empty)" }] };
    },
  },
  {
    name: "cd",
    aliases: [],
    usage: "cd <dir>",
    desc: "Navigate virtual directory or portfolio route",
    run: ({ args, cwd, setCwd }) => {
      const arg = (args[0] || "~").replace(/\/+$/, "") || "~";
      const routeMap: Record<string, string> = {
        projects: "/projects",
        "~/projects": "/projects",
        skills: "/skills",
        "~/skills": "/skills",
        experience: "/experience",
        blogs: "/blogs",
        blog: "/blogs",
        "~/blog": "/blogs",
        contact: "/contact",
      };
      if (arg === "~" || arg === "..") {
        setCwd("~");
        return { ok: true, entries: [{ kind: "line", text: "cwd: ~", tone: "muted" }] };
      }
      const vPath = arg.startsWith("~") ? arg : `${cwd}/${arg}`;
      if (VIRTUAL_FS[vPath]) {
        setCwd(vPath);
        return { ok: true, entries: [{ kind: "line", text: `cwd: ${vPath}`, tone: "muted" }] };
      }
      if (routeMap[arg]) {
        return {
          ok: true,
          routeTo: routeMap[arg],
          entries: [{ kind: "line", text: `routing to ${routeMap[arg]} ...`, tone: "ok" }],
        };
      }
      return {
        ok: false,
        entries: [{ kind: "line", text: `cd: no such directory: ${arg}`, tone: "error" }],
      };
    },
  },
  {
    name: "cat",
    aliases: ["read"],
    usage: "cat <file>",
    desc: "Read a file from the virtual filesystem",
    run: ({ args, cwd }) => {
      const file = args[0];
      if (!file) {
        return { ok: false, entries: [{ kind: "line", text: "usage: cat about.txt", tone: "error" }] };
      }
      const dir = VIRTUAL_FS[cwd] ?? VIRTUAL_FS["~"];
      const content = dir.files[file] ?? VIRTUAL_FS["~"].files[file];
      if (!content) {
        return { ok: false, entries: [{ kind: "line", text: `cat: ${file}: No such file`, tone: "error" }] };
      }
      return { ok: true, entries: [{ kind: "line", text: content, stream: true }] };
    },
  },
  {
    name: "sudo",
    aliases: [],
    desc: "Elevated privilege check",
    run: ({ rawArgs, highlightContactChip }) => {
      if (rawArgs.trim().toLowerCase() === "hire-me") {
        highlightContactChip();
        return {
          ok: true,
          entries: [
            { kind: "line", text: "[sudo] password for recruiter: ********", tone: "muted" },
            { kind: "line", text: "permission granted. unlocking direct contact channel ...", tone: "ok" },
            { kind: "row", label: "reach out ->", value: CONTACT_INFO.email, url: CONTACT_INFO.mailto, copyValue: CONTACT_INFO.email },
          ],
        };
      }
      return {
        ok: false,
        entries: [{ kind: "line", text: "user is not in the sudoers file. Try `sudo hire-me`.", tone: "error" }],
      };
    },
  },
];

export const findCommand = (token: string): CommandDef | undefined => {
  const lower = token.toLowerCase();
  return COMMAND_REGISTRY.find((cmd) => cmd.name === lower || cmd.aliases.includes(lower));
};

export const suggestClosestCommand = (input: string): string | null => {
  const q = input.toLowerCase();
  if (!q) return null;
  const candidates = COMMAND_REGISTRY.flatMap((c) => [c.name, ...c.aliases]);
  let best = "";
  let bestDist = Infinity;

  for (const cand of candidates) {
    const m = q.length;
    const n = cand.length;
    const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    for (let i = 0; i <= m; i += 1) dp[i][0] = i;
    for (let j = 0; j <= n; j += 1) dp[0][j] = j;
    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const cost = q[i - 1] === cand[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    if (dp[m][n] < bestDist) {
      bestDist = dp[m][n];
      best = cand;
    }
  }
  return bestDist <= Math.max(2, Math.floor(q.length * 0.5)) ? best : null;
};
