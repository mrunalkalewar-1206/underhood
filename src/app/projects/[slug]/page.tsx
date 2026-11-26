import { Suspense } from "react";
import { notFound } from "next/navigation";
import Workbench from "@/components/Workbench";
import { PROJECTS } from "@/data/projects";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

async function ProjectContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return <Workbench project={project} />;
}

export default function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#09090B] font-mono text-xs text-zinc-400">
          Loading project workbench...
        </div>
      }
    >
      <ProjectContent params={params} />
    </Suspense>
  );
}