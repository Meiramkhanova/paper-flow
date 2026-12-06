import type { ReactNode } from "react";

interface Props {
  q: string;
  sort: string;
  order: "asc" | "desc";
  sortOptions: { value: string; label: string }[];
  onSearch: (q: string) => void;
  onSort: (sort: string) => void;
  onOrder: (order: "asc" | "desc") => void;
  children?: ReactNode;
}

export function ListToolbar({
  q,
  sort,
  order,
  sortOptions,
  onSearch,
  onSort,
  onOrder,
  children,
}: Props) {
  return (
    <div className="list-toolbar">
      <label className="field">
        Search
        <input
          value={q}
          placeholder="Search…"
          onChange={(e) => onSearch(e.target.value)}
        />
      </label>

      <label className="field">
        Sort by
        <select value={sort} onChange={(e) => onSort(e.target.value)}>
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Order
        <select
          value={order}
          onChange={(e) => onOrder(e.target.value as "asc" | "desc")}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </label>

      {children}
    </div>
  );
}
