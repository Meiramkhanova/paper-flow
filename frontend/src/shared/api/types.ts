export type ListMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type Paginated<T> = {
  items: T[];
  meta: ListMeta;
};

export type ListQuery = {
  q?: string;
  sort?: string;
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
  [key: string]: string | number | boolean | undefined;
};

export function toSearchParams(query: ListQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "" || value === false) continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
