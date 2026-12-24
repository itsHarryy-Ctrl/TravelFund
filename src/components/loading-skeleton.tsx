type SkeletonBlockProps = {
  className?: string;
};

function SkeletonBlock({ className = '' }: SkeletonBlockProps) {
  return <span aria-hidden="true" className={`skeleton-shimmer ${className}`} />;
}

function PlanCardSkeleton() {
  return (
    <div className="panel plan-card skeleton-card" aria-hidden="true">
      <div className="skeleton-card-top">
        <SkeletonBlock className="skeleton-icon" />
        <SkeletonBlock className="skeleton-chip" />
      </div>
      <SkeletonBlock className="skeleton-line skeleton-title" />
      <SkeletonBlock className="skeleton-line skeleton-short" />
      <SkeletonBlock className="skeleton-line skeleton-meta" />
      <SkeletonBlock className="skeleton-line skeleton-progress" />
      <div className="skeleton-card-foot">
        <SkeletonBlock className="skeleton-line skeleton-short" />
        <SkeletonBlock className="skeleton-line skeleton-link" />
      </div>
    </div>
  );
}

export function LoadingSkeleton({ variant }: { variant: 'plans' | 'detail' }) {
  return (
    <section
      className={`loading-skeleton loading-skeleton-${variant}`}
      role="status"
      aria-label="Memuat data"
      aria-busy="true"
    >
      <span className="sr-only">Memuat data...</span>
      {variant === 'plans' ? (
        <div className="plans-grid">
          {Array.from({ length: 3 }, (_, index) => <PlanCardSkeleton key={index} />)}
        </div>
      ) : (
        <>
          <div className="stats-grid">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="stat-card skeleton-stat" aria-hidden="true" key={index}>
                <SkeletonBlock className="skeleton-line skeleton-label" />
                <SkeletonBlock className="skeleton-line skeleton-value" />
                <SkeletonBlock className="skeleton-line skeleton-short" />
              </div>
            ))}
          </div>
          <div className="detail-grid">
            <div className="panel skeleton-panel" aria-hidden="true">
              <SkeletonBlock className="skeleton-line skeleton-heading" />
              {Array.from({ length: 5 }, (_, index) => (
                <div className="skeleton-row" key={index}>
                  <SkeletonBlock className="skeleton-line skeleton-short" />
                  <SkeletonBlock className="skeleton-line skeleton-value" />
                </div>
              ))}
            </div>
            <div className="panel skeleton-panel" aria-hidden="true">
              <SkeletonBlock className="skeleton-line skeleton-heading" />
              <SkeletonBlock className="skeleton-line skeleton-field" />
              <SkeletonBlock className="skeleton-line skeleton-field" />
              <SkeletonBlock className="skeleton-line skeleton-field" />
              <SkeletonBlock className="skeleton-line skeleton-button" />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
