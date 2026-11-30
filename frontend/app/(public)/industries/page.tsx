import type { Metadata } from "next";
import { IndustriesExperience } from "@/components/IndustriesExperience";
import { getProjects, getSettings } from "@/lib/api";

export function generateMetadata(): Metadata { return { title: "Industries" }; }

export default async function IndustriesPage() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()]);
  return <IndustriesExperience projects={projects} settings={settings} />;
}
