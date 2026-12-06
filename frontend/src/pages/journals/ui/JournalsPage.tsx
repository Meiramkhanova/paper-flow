import { useEffect, useState } from "react";
import { JournalCard, getJournals, type Journal } from "@/entities/journal";
import { toMessage } from "@/shared/api/http";
import type { ListMeta } from "@/shared/api/types";
import { useListQuery } from "@/shared/lib/useListQuery";
import { Alert } from "@/shared/ui/Alert";
import { ListToolbar } from "@/shared/ui/ListToolbar";
import { Pagination } from "@/shared/ui/Pagination";
import { Spinner } from "@/shared/ui/Spinner";

export function JournalsPage() {
  const { query, setQuery } = useListQuery({ defaultSort: "name" });
  const [items, setItems] = useState<Journal[] | null>(null);
  const [meta, setMeta] = useState<ListMeta | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    getJournals({
      q: query.q || undefined,
      subjectArea: query.subjectArea || undefined,
      sort: query.sort,
      order: query.order,
      page: query.page,
      limit: query.limit,
    })
      .then((res) => {
        if (cancelled) return;
        setItems(res.items);
        setMeta(res.meta);
        setError(null);
      })
      .catch((err) => {
        if (!cancelled) setError(toMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  if (error) return <Alert type="error" text={error} />;

  return (
    <section className="stack">
      <h1>Journals</h1>

      <ListToolbar
        q={query.q}
        sort={query.sort}
        order={query.order}
        sortOptions={[
          { value: "name", label: "Name" },
          { value: "publisher", label: "Publisher" },
          { value: "createdAt", label: "Created" },
          { value: "id", label: "ID" },
        ]}
        onSearch={(q) => setQuery({ q, page: 1 })}
        onSort={(sort) => setQuery({ sort, page: 1 })}
        onOrder={(order) => setQuery({ order, page: 1 })}
      >
        <label className="field">
          Subject area
          <input
            value={query.subjectArea}
            placeholder="e.g. Biology"
            onChange={(e) =>
              setQuery({ subjectArea: e.target.value, page: 1 })
            }
          />
        </label>
      </ListToolbar>

      {!items ? (
        <Spinner />
      ) : items.length === 0 ? (
        <p className="muted">No journals found</p>
      ) : (
        <div className="grid">
          {items.map((journal) => (
            <JournalCard key={journal.id} journal={journal} />
          ))}
        </div>
      )}

      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPage={(page) => setQuery({ page })}
        />
      )}
    </section>
  );
}
