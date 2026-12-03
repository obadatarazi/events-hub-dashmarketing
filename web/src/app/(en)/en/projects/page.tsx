import { ProjectsRedirect } from "@/components/project/ProjectsRedirect";
import { projectsIndexMetadata } from "@/lib/seo";

export const metadata = projectsIndexMetadata("en");

export default function Page() {
  return <ProjectsRedirect lang="en" />;
}
