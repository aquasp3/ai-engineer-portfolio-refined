const Footer = () => (
  <footer className="border-t-2 border-[var(--ink)] pb-24 pt-6 md:py-6">
    <div className="layout-shell flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
      <span className="font-bold">
        Sathvik Konduri<span className="text-[var(--accent)]">.</span>
      </span>
      <span className="font-mono text-[var(--muted-ink)]">
        © {new Date().getFullYear()} / Built with React & Tailwind
      </span>
    </div>
  </footer>
);

export default Footer;
