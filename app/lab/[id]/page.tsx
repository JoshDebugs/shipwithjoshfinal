import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { labProjects } from "@/lib/data/ai-projects";
import { labDetails } from "@/lib/data/lab-details";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { LabProjectBody } from "@/components/lab/LabProjectBody";

/**
 * Lab project page, reached from a card in the home page's Lab, the next-project chain,
 * or a shared link. The story lives in `<LabProjectBody>`; this route adds the chrome.
 */

type RouteParams = { id: string };

// Only the projects in lib/data/ai-projects.ts; any other id is a 404.
export const dynamicParams = false;

export function generateStaticParams(): RouteParams[] {
  return labProjects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = labProjects.find((p) => p.id === id);
  const detail = labDetails[id];
  if (!project || !detail) return { title: "project not found" };
  const images = project.image ? [{ url: project.image, width: 2400, height: 1500, alt: project.name }] : undefined;
  return {
    title: `${project.name}. from the lab`,
    description: detail.summary,
    openGraph: {
      title: `${project.name} · shipwithjosh.com`,
      description: project.tagline,
      type: "article",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: project.name,
      description: project.tagline,
      images: project.image ? [project.image] : undefined,
    },
  };
}

export default async function LabProjectPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { id } = await params;
  const index = labProjects.findIndex((p) => p.id === id);
  const project = labProjects[index];
  const detail = labDetails[id];
  if (!project || !detail) notFound();

  return (
    <main className="relative bg-bg">
      {/* Top chrome: the floating nav pill sits in the middle, so these stay at the edges */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 pt-6 md:pt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-soft">
        <Link
          href="/#lab"
          className="group flex items-center gap-2 hover:text-accent transition-colors"
          data-cursor="hover"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className="transition-transform duration-500 group-hover:-translate-x-1"
          >
            <path d="M10 6H2M2 6L6 2M2 6L6 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
          back to the lab
        </Link>
        <div className="tabular text-muted hidden md:block">
          {String(index + 1).padStart(2, "0")} ── of ── {String(labProjects.length).padStart(2, "0")}
        </div>
      </header>

      <ScrollReveal>
        <LabProjectBody project={project} detail={detail} />
      </ScrollReveal>

      {/* Footer */}
      <footer className="border-t border-line px-6 md:px-12 py-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
          <div className="flex items-center gap-4">
            <span>© 2026 joshmann singh</span>
            <span className="hidden md:inline text-line">/</span>
            <span className="hidden md:inline">shipwithjosh.com</span>
          </div>
          <Link href="/" className="text-fg-soft hover:text-accent transition-colors" data-cursor="hover">
            ← back home
          </Link>
        </div>
      </footer>
    </main>
  );
}
