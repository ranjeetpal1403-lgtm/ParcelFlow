import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  PAGE_SIZE_OPTIONS,
} from "../../data/operations";

export default function Pagination({
  pagination,
  pageSize,
  onPageChange,
  onPageSizeChange,
}) {
  const {
    total,
    currentPage,
    totalPages,
    start,
    end,
  } = pagination;

  return (
    <div className="operations-pagination">
      <span>
        Showing {start}–{end} of {total}
        {" "}shipments
      </span>

      <div className="pagination-controls">
        <label className="page-size-control">
          Rows

          <select
            className="operations-select"
            value={pageSize}
            onChange={(event) =>
              onPageSizeChange(
                Number(event.target.value)
              )
            }
          >
            {PAGE_SIZE_OPTIONS.map(
              (size) => (
                <option
                  key={size}
                  value={size}
                >
                  {size}
                </option>
              )
            )}
          </select>
        </label>

        <button
          type="button"
          className="icon-button pagination-button"
          aria-label="Previous page"
          disabled={currentPage <= 1}
          onClick={() =>
            onPageChange(currentPage - 1)
          }
        >
          <ChevronLeft size={19} />
        </button>

        <span className="pagination-page">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          className="icon-button pagination-button"
          aria-label="Next page"
          disabled={
            currentPage >= totalPages
          }
          onClick={() =>
            onPageChange(currentPage + 1)
          }
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}