import { NextRequest, NextResponse } from "next/server";
import { ApiError, getPostsPage, getProjectsPage } from "@/lib/api";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const resource = search.get("resource");
  const page = Number(search.get("page") ?? "1");
  if ((resource !== "projects" && resource !== "posts") || !Number.isSafeInteger(page) || page < 1) {
    return NextResponse.json({ message: "Invalid list request." }, { status: 400 });
  }
  const category = search.get("category") ?? undefined;
  if (category && (resource !== "posts" || category.length > 80)) {
    return NextResponse.json({ message: "Invalid list filter." }, { status: 400 });
  }

  try {
    const result = resource === "projects"
      ? await getProjectsPage(page, 12)
      : await getPostsPage(page, 12, category);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=60" },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ message: error.message }, { status: error.status >= 500 ? 502 : error.status });
    }
    throw error;
  }
}
