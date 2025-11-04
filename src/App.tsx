import { useState, useEffect, useMemo, useRef } from "react";
import { DataTable } from "primereact/datatable";
import type { DataTablePageEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { Checkbox } from "primereact/checkbox";
import { Tag } from "primereact/tag";
import { OverlayPanel } from "primereact/overlaypanel";
import { InputNumber } from "primereact/inputnumber";
import { ChevronDownIcon } from "@heroicons/react/24/solid";

interface Artwork {
  id: number;
  title: string;
  artist_display: string;
}

const fetchArtworks = async (
  page: number,
  limit: number
): Promise<{ data: Artwork[]; total: number }> => {
  const res = await fetch(
    `https://api.artic.edu/api/v1/artworks?page=${page}&limit=${limit}`
  );
  const json = await res.json();
  return {
    data: (json.data || []).map((art: any) => ({
      id: art.id,
      title: art.title,
      artist_display: art.artist_display,
    })),
    total: json.pagination?.total || 0,
  };
};

export default function App() {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(12);
  const [data, setData] = useState<Artwork[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [selectionMap, setSelectionMap] = useState<Map<number, boolean>>(
    new Map()
  );
  const [bulkSelectCount, setBulkSelectCount] = useState<number | null>(null);
  const overlayRef = useRef<OverlayPanel>(null);
  const selectAllRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchArtworks(page, rows)
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
          setTotal(res.total);
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, rows]);

  const visibleSelection = useMemo(
    () => data.filter((d) => selectionMap.get(d.id)),
    [data, selectionMap]
  );

  const onSelectionChange = (e: any) => {
    const newMap = new Map(selectionMap);
    data.forEach((a) => newMap.delete(a.id));
    (e.value as Artwork[]).forEach((a) => newMap.set(a.id, true));
    setSelectionMap(newMap);
  };

  const allVisibleSelected =
    data.length > 0 && data.every((a) => selectionMap.get(a.id));
  const someVisibleSelected =
    data.length > 0 &&
    data.some((a) => selectionMap.get(a.id)) &&
    !allVisibleSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  const handleSelectAllVisible = (checked: boolean) => {
    const next = new Map(selectionMap);
    data.forEach((a) => (checked ? next.set(a.id, true) : next.delete(a.id)));
    setSelectionMap(next);
  };

  const onPage = (e: DataTablePageEvent) => {
    setPage(e.page! + 1);
    setRows(e.rows);
  };

  const handleBulkSelect = () => {
    if (!bulkSelectCount) return;
    const next = new Map(selectionMap);
    const manuallyDeselected = new Set<number>(
      Array.from(selectionMap.entries())
        .filter(([, selected]) => selected === false)
        .map(([id]) => id)
    );
    for (
      let idx = 1, count = 0;
      count < bulkSelectCount && idx <= total;
      idx++
    ) {
      if (!manuallyDeselected.has(idx)) {
        next.set(idx, true);
        count++;
      }
    }
    setSelectionMap(next);
    overlayRef.current?.hide();
    setBulkSelectCount(null);
  };

  const clearSelection = () => setSelectionMap(new Map());

  // Custom header for DataTable for gray background and only for selection (no columns)
  const customHeader = (
    <div className="flex flex-wrap justify-between items-center p-2 bg-gray-100 rounded-t-lg">
      <div className="flex items-center gap-2">
        <Checkbox
          inputRef={selectAllRef}
          checked={allVisibleSelected}
          onChange={(e) => handleSelectAllVisible(!!e.checked)}
          className="mr-1 rounded-md"
          aria-label={allVisibleSelected ? "Deselect all" : "Select all"}
        />
        <button
          className="p-1 rounded-md hover:bg-gray-200 ml-0.5"
          onClick={(e) => overlayRef.current?.toggle(e)}
          aria-label="Open bulk selection"
        >
          <ChevronDownIcon className="w-4 h-4 text-gray-600" />
        </button>
        <OverlayPanel ref={overlayRef} className="p-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold mb-1">
              Select number of rows (multi-page):
            </span>
            <InputNumber
              value={bulkSelectCount ?? undefined}
              min={1}
              max={total}
              placeholder="e.g. 20"
              onValueChange={(e) => setBulkSelectCount(Number(e.value))}
              inputClassName="w-full px-2 py-1 border rounded-md"
            />
            <button
              type="button"
              className="mt-2 px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              disabled={!bulkSelectCount || bulkSelectCount < 1}
              onClick={handleBulkSelect}
            >
              Submit
            </button>
          </div>
        </OverlayPanel>
      </div>
      <span className="text-sm text-gray-600"></span>
    </div>
  );

  // Custom paginator: Centered with margin/padding
  const customPaginator = (options: any) => (
    <div className="flex justify-center my-8">{options.paginatorElements}</div>
  );

  // Remove tick/caret below checked checkbox via CSS override
  // (PrimeReact uses .p-checkbox-icon for the tick; this disables extra tick/caret beneath)
  // Place in your global styles or add to your CSS-in-JS solution
  // .no-extra-checkbox-tick .p-checkbox-icon:after { display: none!important; }

  return (
    <section className="min-h-screen bg-gray-50 flex flex-col items-center py-6">
      <style>{`
        /* Remove tick/caret or any unwanted extra below the checkbox */
        .no-extra-checkbox-tick .p-checkbox-icon:after { display: none !important; }
      `}</style>
      <h1 className="text-2xl font-bold mb-2 text-gray-800">Artworks Table</h1>
      <div className="w-full max-w-4xl flex flex-wrap items-center mb-2 gap-2">
        <span className="text-sm font-medium">
          Selected:
          <Tag
            value={Array.from(selectionMap.values())
              .filter(Boolean)
              .length.toString()}
            className="ml-1 rounded-md"
          />
        </span>
        {Array.from(selectionMap.values()).some(Boolean) && (
          <button
            className="ml-2 px-3 py-1 bg-red-500 text-white rounded-md shadow-sm text-xs hover:bg-red-600"
            aria-label="Clear selection"
            onClick={clearSelection}
          >
            Clear
          </button>
        )}
      </div>
      <div className="w-full max-w-4xl">
        <DataTable
          value={data}
          loading={loading}
          dataKey="id"
          paginator
          onPage={onPage}
          rows={rows}
          totalRecords={total}
          first={(page - 1) * rows}
          rowsPerPageOptions={[6, 12, 24, 50]}
          // template={customPaginator}
          lazy
          selection={visibleSelection}
          selectionMode="checkbox"
          onSelectionChange={onSelectionChange}
          className="border border-gray-200 rounded-lg bg-white"
          showGridlines
          header={customHeader}
          rowClassName={() => "border-b border-gray-200"} // ✅ separates rows
        >
          {/* Checkbox column */}
          <Column
            selectionMode="multiple"
            headerStyle={{
              width: "3rem",
              background: "#f3f4f6", // ✅ light gray header
              borderBottom: "1px solid #e5e7eb",
            }}
            bodyStyle={{
              borderBottom: "1px solid #e5e7eb", // ✅ light gray divider between rows
            }}
            bodyClassName="no-extra-checkbox-tick"
          />

          {/* ID Column */}
          <Column
            field="id"
            header="ID"
            headerStyle={{
              background: "#f9fafb", // ✅ slightly lighter gray header
              fontWeight: "500",
              borderBottom: "1px solid #e5e7eb",
            }}
            bodyStyle={{
              borderBottom: "1px solid #e5e7eb",
            }}
            style={{ minWidth: "70px" }}
          />

          {/* Title Column */}
          <Column
            field="title"
            header="Title"
            headerStyle={{
              background: "#f9fafb",
              fontWeight: "500",
              borderBottom: "1px solid #e5e7eb",
            }}
            bodyStyle={{
              borderBottom: "1px solid #e5e7eb",
            }}
            style={{ minWidth: "200px" }}
          />

          {/* Artist Column */}
          <Column
            field="artist_display"
            header="Artist"
            headerStyle={{
              background: "#f9fafb",
              fontWeight: "500",
              borderBottom: "1px solid #e5e7eb",
            }}
            bodyStyle={{
              borderBottom: "1px solid #e5e7eb",
            }}
            style={{ minWidth: "200px" }}
          />
        </DataTable>
      </div>
    </section>
  );
}
