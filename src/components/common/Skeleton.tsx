export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-[#1a2d4a] rounded-xl ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="bg-[#13223D] border border-[rgba(148,163,184,0.18)] rounded-2xl p-5 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}
