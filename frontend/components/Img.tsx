import type { Media } from "@/types";

// Plain <img>: media is served by the API origin, so no image-domain configuration is needed. Width/height reserve space (no layout shift).
export function Img({ media, className = "", eager = false, alt }: { media?: Media; className?: string; eager?: boolean; alt?: string }) {
  if (!media) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={media.url} alt={alt ?? media.alt ?? ""} width={media.width} height={media.height} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />;
}
