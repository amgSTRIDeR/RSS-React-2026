type PageButton = number | 'start-gap' | 'end-gap';

export function pageButtons(page: number, total: number): PageButton[] {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(page - 1, total - 3));
  const end = Math.min(total - 1, Math.max(page + 1, 3));
  return [
    1,
    ...(start > 2 ? ['start-gap' as const] : []),
    ...Array.from({ length: end - start + 1 }, (_, index) => start + index),
    ...(end < total - 1 ? ['end-gap' as const] : []),
    total,
  ];
}

interface PaginationProps {
  page: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, total, onPageChange }: PaginationProps) {
  if (total === 0) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        ‹
      </button>
      {pageButtons(page, total).map((value) =>
        typeof value === 'number' ? (
          <button
            key={value}
            type="button"
            className={value === page ? 'current-page' : ''}
            aria-label={`Page ${value}`}
            aria-current={value === page ? 'page' : undefined}
            onClick={() => onPageChange(value)}
          >
            {value}
          </button>
        ) : (
          <span key={value} aria-hidden="true">
            …
          </span>
        ),
      )}
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= total}
        onClick={() => onPageChange(page + 1)}
      >
        ›
      </button>
    </nav>
  );
}
