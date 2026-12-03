import { LandingPage } from "@/components/landing/LandingPage";
import { PAGE_IDS, getPage } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ page: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PAGE_IDS.map((page) => ({ page }));
}

export async function generateMetadata({ params }: Props) {
  return pageMetadata("en", (await params).page);
}

export default async function Page({ params }: Props) {
  const page = getPage("en", (await params).page);
  if (!page) notFound();
  return <LandingPage lang="en" page={page} />;
}
