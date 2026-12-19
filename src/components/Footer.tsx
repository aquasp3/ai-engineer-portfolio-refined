const Footer = () => (
  <footer className="border-t-2 border-[var(--border)] bg-[var(--surface)] pb-24 pt-6 md:py-5">
    <div className="layout-shell flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
      <span className="font-display tracking-tight text-[var(--ink)]">
        Sathvik Konduri<span className="text-[var(--gold)]">.</span>
      </span>
      <span className="font-mono text-[11px] tabular-nums text-[var(--muted-ink)]">
        © {new Date().getFullYear()} · HYD, IN · React & Tailwind
      </span>
    </div>
  </footer>
);

export default Footer;
