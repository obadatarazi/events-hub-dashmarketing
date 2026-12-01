import { ProjectPage, projectOrThrow } from "@/components/project/ProjectPage";
import { projectSlugs } from "@/content/projects";
import { projectMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projectSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return projectMetadata("en", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ProjectPage project={projectOrThrow("en", (await params).slug)} />;
}
