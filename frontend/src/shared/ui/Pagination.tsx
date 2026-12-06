interface Props {
  page: number;
  totalPages: number;
  total: number;
  onPage: (page: number) => void;
}

export function Pagination({ page, totalPages, total, onPage }: Props) {
  if (totalPages <= 1) {
    return (
      <p className="muted">
        {total} result{total === 1 ? "" : "s"}
      </p>
    );
  }

  return (
    <div className="pagination">
      <button
        className="btn"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span className="muted">
        Page {page} of {totalPages} · {total} total
      </span>
      <button
        className="btn"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}>
        Next
      </button>
    </div>
  );
}
