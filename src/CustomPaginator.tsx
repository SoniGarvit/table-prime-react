import { Paginator } from "primereact/paginator";
import type { PaginatorPageChangeEvent } from "primereact/paginator";

interface CustomPaginatorProps {
  page: number;
  rows: number;
  total: number;
  onPageChange: (page: number, rows: number) => void;
}

export default function CustomPaginator({
  page,
  rows,
  total,
  onPageChange,
}: CustomPaginatorProps) {
  const handlePageChange = (e: PaginatorPageChangeEvent) => {
    onPageChange(e.page + 1, e.rows);
  };

  return (
    <div className="flex justify-center mt-6">
      <Paginator
        first={(page - 1) * rows}
        rows={rows}
        totalRecords={total}
        rowsPerPageOptions={[6, 12, 24, 50]}
        onPageChange={handlePageChange}
        template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        className="p-3 rounded-lg border border-gray-200 shadow-sm bg-white text-gray-700 flex justify-center items-center flex-wrap gap-1"
      >
      </Paginator>

      <style>{`
        /* Custom Tailwind-friendly overrides */
        .p-paginator .p-paginator-pages .p-paginator-page {
          margin: 0 2px;
          border-radius: 6px;
          padding: 4px 8px;
        }
        .p-paginator .p-paginator-pages .p-paginator-page.p-highlight {
          background-color: #3b82f6;
          color: #fff;
        }
        .p-paginator .p-paginator-first,
        .p-paginator .p-paginator-prev,
        .p-paginator .p-paginator-next,
        .p-paginator .p-paginator-last {
          color: #4b5563;
          transition: color 0.2s ease;
        }
        .p-paginator .p-paginator-first:hover,
        .p-paginator .p-paginator-prev:hover,
        .p-paginator .p-paginator-next:hover,
        .p-paginator .p-paginator-last:hover {
          color: #2563eb;
        }
        .p-paginator .p-dropdown {
          margin-left: 0.75rem;
          border-radius: 6px;
          border-color: #d1d5db;
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  );
}
