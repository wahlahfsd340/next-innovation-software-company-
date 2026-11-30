"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Pagination = { page: number; hasNextPage: boolean };
type Result<T> = { items: T[]; pagination?: Pagination };

export function useInfinitePublicList<T extends { id: string }>({
  resource,
  initialItems,
  initialHasNextPage,
  category,
  autoLoad = true,
}: {
  resource: "projects" | "posts";
  initialItems: T[];
  initialHasNextPage: boolean;
  category?: string;
  autoLoad?: boolean;
}) {
  const [items, setItems] = useState(initialItems);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(initialHasNextPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadNextPage = useCallback(async () => {
    if (!hasNextPage || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ resource, page: String(page + 1) });
      if (category) params.set("category", category);
      const response = await fetch(`/api/public/list?${params}`);
      const result = await response.json() as Result<T> & { message?: string };
      if (!response.ok || !Array.isArray(result.items) || !result.pagination) {
        throw new Error(result.message || "Could not load more content.");
      }
      setItems((current) => {
        const existing = new Set(current.map((item) => item.id));
        return [...current, ...result.items.filter((item) => !existing.has(item.id))];
      });
      setPage(result.pagination.page);
      setHasNextPage(result.pagination.hasNextPage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load more content.");
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [category, hasNextPage, page, resource]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!autoLoad || !sentinel || !hasNextPage || loading || error || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadNextPage();
    }, { rootMargin: "600px 0px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [autoLoad, error, hasNextPage, loadNextPage, loading]);

  return { items, hasNextPage, loading, error, loadNextPage, sentinelRef };
}
