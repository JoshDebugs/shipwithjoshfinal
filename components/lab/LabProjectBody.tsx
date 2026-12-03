import Image from "next/image";
import Link from "next/link";
import { SiGithub } from "react-icons/si";
import { labProjects, labStatusLabel, type LabProject } from "@/lib/data/ai-projects";
import type { LabDetail } from "@/lib/data/lab-details";
import { Section } from "@/components/case-study/Section";

/**
 * The page for one Lab build, rendered by `app/lab/[id]/page.tsx`: what it is, the
 * problem, who it's for, how it works, what's inside, the numbers, the stack, where it
 * stands and the code. The route supplies the header and footer.
 *
 * Elements with className="reveal" fade up on enter (the route wraps this in ScrollReveal).
 */

const numberCols: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

export function LabProjectBody({
  project,
  detail,
}: {
  project: LabProject;
  detail: LabDetail;
}) {
  const i = labProjects.findIndex((p) => p.id === project.id);
  const next = labProjects[(i + 1) % labProjects.length];
  const repoPath = project.href?.replace(/^https?:\/\//, "");

  const facts = [
    { label: "what", value: detail.kind },
    { label: "built with", value: project.stack.slice(0, 3).join(" · ") },
    { label: "status", value: labStatusLabel[project.status] },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative px-6 md:px-12 pt-16 md:pt-28 pb-12 md:pb-16">
        <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted reveal">
          // from the lab, no. {String(i + 1).padStart(2, "0")}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6 md:gap-10 reveal">
          <h1 className="text-[clamp(2.75rem,11vw,9.5rem)] font-medium leading-[0.95] tracking-[-0.045em]">
            {project.name}
            <span className="text-accent">.</span>
          </h1>
          {project.href && <GithubButton href={project.href} />}
        </div>

        <p className="mt-6 max-w-2xl text-lg md:text-2xl font-bold text-fg leading-snug reveal">
          {project.tagline}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2 md:gap-3 reveal">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-bg-soft px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {labStatusLabel[project.status]}
          </span>
          <span className="inline-flex items-center rounded-full border border-line bg-bg-soft px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-soft">
            {detail.kind}
          </span>
        </div>
      </section>

      {/* Cover */}
      {project.image && (
        <section className="px-6 md:px-12 pb-12 md:pb-20">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-line bg-bg-soft reveal">
            <Image
              src={project.image}
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 88vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>
      )}

      {/* Quick facts */}
      <section className="px-6 md:px-12 pb-16 md:pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 reveal">
          {facts.map((f) => (
            <div key={f.label} className="rounded-md border border-line bg-bg-soft/40 px-4 py-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                {f.label}
              </div>
              <div className="mt-2 text-base md:text-lg text-fg">{f.value}</div>
            </div>
          ))}
        </div>
      </section>

      <Section eyebrow="// what it is">
        <p className="text-lg md:text-xl text-fg leading-relaxed max-w-3xl">{detail.summary}</p>
      </Section>

      <Section eyebrow="// the problem">
        <p className="text-lg md:text-xl text-fg leading-relaxed max-w-3xl">{detail.problem}</p>
      </Section>

      <Section eyebrow="// who it's for">
        <Bullets items={detail.audience} />
      </Section>

      <Section eyebrow="// how it works">
        <ol className="grid gap-3 md:grid-cols-2">
          {detail.howItWorks.map((s, n) => (
            <li key={s.step} className="rounded-lg border border-line bg-bg-soft/40 p-5 md:p-6">
              <div className="flex items-start gap-4">
                <span className="mt-1 font-mono text-xs tracking-[0.2em] text-muted tabular">
                  {String(n + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg md:text-xl font-medium text-fg tracking-[-0.02em]">
                    {s.step}
                  </h3>
                  <p className="mt-2 text-base text-fg-soft leading-relaxed">{s.detail}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="// what's inside">
        <Bullets items={detail.features} />
      </Section>

      {detail.numbers.length > 0 && (
        <Section eyebrow="// by the numbers">
          <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${numberCols[Math.min(detail.numbers.length, 4)]}`}>
            {detail.numbers.map((n) => (
              <div key={n.label} className="rounded-md border border-line bg-bg-soft/40 px-5 py-6">
                <div className="text-3xl md:text-4xl font-medium tracking-[-0.03em] text-fg">
                  {n.value}
                </div>
                <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted leading-relaxed">
                  {n.label}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section eyebrow="// stack">
        <div className="flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <span
              key={s}
              className="inline-flex items-center rounded-full border border-line bg-bg-soft px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-fg-soft"
            >
              {s}
            </span>
          ))}
        </div>
      </Section>

      <Section eyebrow="// where it's at">
        <p className="text-lg md:text-xl text-fg-soft leading-relaxed max-w-3xl">{detail.status}</p>
      </Section>

      {/* The code */}
      {project.href && repoPath && (
        <section className="relative px-6 md:px-12 py-16 md:py-24 overflow-hidden border-t border-line">
          <div className="grid-bg absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted reveal">
              // the code
            </div>
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-8 block reveal"
              data-cursor="hover"
            >
              <span className="block break-words text-[clamp(1.6rem,5.5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.04em] text-fg transition-colors duration-500 group-hover:text-accent">
                {repoPath}
              </span>
            </a>
            <p className="mt-6 max-w-2xl text-lg md:text-xl text-fg-soft leading-relaxed reveal">
              Open source. Read it, run it, fork it.
            </p>
            <div className="mt-10 reveal">
              <GithubButton href={project.href} />
            </div>
          </div>
        </section>
      )}

      {/* Next from the lab */}
      <section className="border-t border-line px-6 md:px-12 py-16 md:py-24">
        <Link href={`/lab/${next.id}`} className="group block reveal" data-cursor="hover">
          <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted mb-4">
            next from the lab
          </div>
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <div className="text-3xl md:text-6xl font-medium tracking-[-0.03em] leading-none text-fg group-hover:text-accent transition-colors duration-500">
                {next.name}
              </div>
              <div className="mt-2 text-sm md:text-base text-fg-soft">{next.tagline}</div>
            </div>
            <div className="text-fg-soft group-hover:text-accent transition-colors duration-500">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                className="transition-transform duration-500 group-hover:translate-x-2"
              >
                <path d="M6 16H26M26 16L18 8M26 16L18 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
            </div>
          </div>
        </Link>
      </section>
    </>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 max-w-3xl">
      {items.map((item) => (
        <li key={item} className="flex gap-4 text-base md:text-lg text-fg-soft leading-relaxed">
          <span className="mt-3 h-px w-4 flex-none bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function GithubButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative inline-flex items-center justify-center gap-3 rounded-full bg-accent px-8 py-4 md:px-10 md:py-5 font-mono text-sm md:text-base font-bold uppercase tracking-[0.15em] text-bg transition-all duration-300 hover:scale-105 hover:bg-fg active:scale-95 active:bg-fg-soft"
      data-cursor="hover"
    >
      <SiGithub className="h-4 w-4 md:h-5 md:w-5" aria-hidden />
      <span>view on github</span>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
        aria-hidden
      >
        <path d="M4 12L12 4M12 4H6M12 4V10" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
      </svg>
    </a>
  );
}
