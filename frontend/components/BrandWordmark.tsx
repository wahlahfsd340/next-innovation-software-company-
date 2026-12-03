export function BrandWordmark({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`brand-wordmark ${className}`}>
      <strong>{name}</strong>
      <small>Software Company</small>
    </span>
  );
}
