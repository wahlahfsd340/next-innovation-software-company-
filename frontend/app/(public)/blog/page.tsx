import type { Metadata } from "next";
import { BlogExperience } from "@/components/BlogExperience";
import { getLang, getPostsPage } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Engineering Notes", description: "Practical perspectives on software, AI and digital product engineering." };
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [posts, lang] = await Promise.all([getPostsPage(1, 12, category), getLang()]);
  return <BlogExperience key={category ?? "all"} posts={posts.items} pagination={posts.pagination} lang={lang} activeCategory={category} />;
}
