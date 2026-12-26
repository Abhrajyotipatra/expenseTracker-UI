function Pagination({ page, hasNext, onChange }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="btn-ghost">
        Previous
      </button>
      <span className="text-soft">Page {page}</span>
      <button type="button" disabled={!hasNext} onClick={() => onChange(page + 1)} className="btn-ghost">
        Next
      </button>
    </div>
  );
}

export default Pagination;
