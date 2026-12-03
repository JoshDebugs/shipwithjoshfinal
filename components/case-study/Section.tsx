/**
 * A titled block on the case-study and Lab project pages: a hairline on top and a
 * mono eyebrow. Both parts carry className="reveal", so ScrollReveal fades them up.
 */
export function Section({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <section className="px-6 md:px-12 py-12 md:py-20 border-t border-line">
      <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted mb-8 md:mb-10 reveal">
        {eyebrow}
      </div>
      <div className="reveal">{children}</div>
    </section>
  );
}
