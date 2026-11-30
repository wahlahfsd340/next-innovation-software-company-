import type { Metadata } from "next";
import { ProjectsExperience } from "@/components/ProjectsExperience";
import { getProjectsPage, getSettings } from "@/lib/api";

export function generateMetadata(): Metadata { return { title: "Projects & Case Studies" }; }

export default async function ProjectsPage() {
  const [projects, settings] = await Promise.all([getProjectsPage(1, 12), getSettings()]);
  return <ProjectsExperience projects={projects.items} pagination={projects.pagination} settings={settings} />;
}
