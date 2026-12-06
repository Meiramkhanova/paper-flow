import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

type Options = {
  defaultSort?: string;
  defaultOrder?: "asc" | "desc";
  defaultLimit?: number;
};

export function useListQuery({
  defaultSort = "id",
  defaultOrder = "asc",
  defaultLimit = 9,
}: Options = {}) {
  const [params, setParams] = useSearchParams();

  const query = useMemo(() => {
    const page = Number(params.get("page") ?? "1");
    const limit = Number(params.get("limit") ?? String(defaultLimit));
    return {
      q: params.get("q") ?? "",
      sort: params.get("sort") ?? defaultSort,
      order: (params.get("order") as "asc" | "desc") ?? defaultOrder,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      limit: Number.isFinite(limit) && limit > 0 ? limit : defaultLimit,
      language: params.get("language") ?? "",
      subjectArea: params.get("subjectArea") ?? "",
      status: params.get("status") ?? "",
      mine: params.get("mine") === "true",
    };
  }, [params, defaultSort, defaultOrder, defaultLimit]);

  const setQuery = useCallback(
    (patch: Partial<typeof query>) => {
      const next = new URLSearchParams(params);
      const merged = { ...query, ...patch };

      const entries: Record<string, string | boolean | number> = {
        q: merged.q,
        sort: merged.sort,
        order: merged.order,
        page: merged.page,
        limit: merged.limit,
        language: merged.language,
        subjectArea: merged.subjectArea,
        status: merged.status,
        mine: merged.mine,
      };

      for (const [key, value] of Object.entries(entries)) {
        if (
          value === "" ||
          value === false ||
          (key === "page" && value === 1) ||
          (key === "limit" && value === defaultLimit) ||
          (key === "sort" && value === defaultSort) ||
          (key === "order" && value === defaultOrder)
        ) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }

      setParams(next, { replace: true });
    },
    [params, query, setParams, defaultLimit, defaultSort, defaultOrder],
  );

  return { query, setQuery };
}
