import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { blogs, contact, type BlogCategory } from "@/data/portfolio";

const CATEGORIES: ("All" | BlogCategory)[] = [
  "All",
  "AI & Agents",
  "Backend & Systems",
  "NLP & Python",
];

const BlogsPage = () => {
  const [selectedCategory, setSelectedCategory] = useState<"All" | BlogCategory>("All");

  const filteredBlogs =
    selectedCategory === "All"
      ? blogs
      : blogs.filter((post) => post.category === selectedCategory);

  return (
    <section className="layout-shell py-12 sm:py-20">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs text-[var(--accent-text)]">
            05 // WRITING ({blogs.length} ARTICLES)
          </p>
          <h1 className="font-display mt-3 text-5xl sm:text-6xl">
            Technical field
            <br />
            notes.
          </h1>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            const count =
              category === "All"
                ? blogs.length
                : blogs.filter((b) => b.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1 font-mono text-xs uppercase cursor-pointer ${
                  isActive ? "ink-pill-active" : "ink-pill"
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Ruled Editorial Article List */}
      <div className="mt-10 border-t-2 border-[var(--ink)] sm:mt-12">
        <AnimatePresence mode="popLayout">
          {filteredBlogs.map((post, idx) => {
            const number = String(idx + 1).padStart(2, "0");
            return (
              <motion.a
                layout
                key={post.title}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
                className="group grid min-w-0 gap-3 border-b-2 border-[var(--ink)] py-6 transition-colors hover:bg-[var(--surface)]/80 sm:grid-cols-[96px_minmax(0,1fr)_36px] sm:px-3"
              >
                <div className="font-mono text-xs tabular-nums text-[var(--accent-text)]">
                  <span>{number} //</span>
                  <span className="mt-1 block text-[11px] text-[var(--muted-ink)]">
                    {post.date}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent-text)] sm:text-xl">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted-ink)]">
                    {post.subtitle}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-[var(--muted-ink)]">
                      {post.readTime}
                    </span>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-[var(--ink)]/30 bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <span className="flex h-8 w-8 items-center justify-center self-start border-2 border-transparent text-[var(--ink)] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[var(--border)] group-hover:bg-[var(--accent)] group-hover:text-[#FFF0DC] sm:justify-self-end">
                  <ArrowUpRight size={18} />
                </span>
              </motion.a>
            );
          })}
        </AnimatePresence>
      </div>

      <a
        href={contact.medium}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-7 inline-flex min-h-[44px] items-center font-bold underline decoration-[var(--accent)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--accent)]"
      >
        Read all on Medium ↗
      </a>
    </section>
  );
};

export default BlogsPage;
