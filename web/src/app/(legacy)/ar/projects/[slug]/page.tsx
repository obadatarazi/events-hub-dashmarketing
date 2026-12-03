import type { Metadata } from "next";
import { LegacyRedirect } from "@/components/layout/LegacyRedirect";
import { projectSlugs } from "@/content/projects";
import { absolute } from "@/lib/paths";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projectSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    robots: { index: false, follow: true },
    alternates: { canonical: absolute(`/projects/${slug}/`) },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <LegacyRedirect to={`/projects/${slug}/`} />;
}
