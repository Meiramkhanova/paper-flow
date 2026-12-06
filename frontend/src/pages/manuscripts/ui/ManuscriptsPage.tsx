import { useEffect, useState } from "react";
import { useSession } from "@/entities/session";
import {
  ManuscriptCard,
  deleteManuscript,
  getManuscripts,
  type Manuscript,
} from "@/entities/manuscript";
import { CreateManuscriptForm } from "@/features/create-manuscript";
import { EditManuscriptForm } from "@/features/edit-manuscript";
import { toMessage } from "@/shared/api/http";
import type { ListMeta } from "@/shared/api/types";
import { useListQuery } from "@/shared/lib/useListQuery";
import { Alert } from "@/shared/ui/Alert";
import { ListToolbar } from "@/shared/ui/ListToolbar";
import { Pagination } from "@/shared/ui/Pagination";
import { Spinner } from "@/shared/ui/Spinner";

export function ManuscriptsPage() {
  const { user } = useSession();
  const { query, setQuery } = useListQuery({
    defaultSort: "createdAt",
    defaultOrder: "desc",
  });
  const [items, setItems] = useState<Manuscript[] | null>(null);
  const [meta, setMeta] = useState<ListMeta | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    getManuscripts({
      q: query.q || undefined,
      language: query.language || undefined,
      mine: query.mine || undefined,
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
  }, [query, reloadKey]);

  async function handleDelete(id: number) {
    setError(null);
    try {
      await deleteManuscript(id);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(toMessage(err));
    }
  }

  function replace(updated: Manuscript) {
    setItems(
      (prev) => prev?.map((m) => (m.id === updated.id ? updated : m)) ?? null,
    );
    setEditingId(null);
  }

  const myResearcherId = user?.researcher?.id;

  return (
    <section className="stack">
      <h1>Manuscripts</h1>
      {error && <Alert type="error" text={error} />}

      {user?.researcher && (
        <CreateManuscriptForm
          researcherId={user.researcher.id}
          onCreated={() => {
            setQuery({ page: 1 });
            setReloadKey((k) => k + 1);
          }}
        />
      )}

      <ListToolbar
        q={query.q}
        sort={query.sort}
        order={query.order}
        sortOptions={[
          { value: "createdAt", label: "Created" },
          { value: "title", label: "Title" },
          { value: "language", label: "Language" },
          { value: "id", label: "ID" },
        ]}
        onSearch={(q) => setQuery({ q, page: 1 })}
        onSort={(sort) => setQuery({ sort, page: 1 })}
        onOrder={(order) => setQuery({ order, page: 1 })}
      >
        <label className="field">
          Language
          <input
            value={query.language}
            placeholder="en"
            onChange={(e) => setQuery({ language: e.target.value, page: 1 })}
          />
        </label>
        <label className="field checkbox-field">
          <span>Only mine</span>
          <input
            type="checkbox"
            checked={query.mine}
            onChange={(e) => setQuery({ mine: e.target.checked, page: 1 })}
          />
        </label>
      </ListToolbar>

      {!items && !error && <Spinner />}

      {items && items.length === 0 && (
        <p className="muted">No manuscripts found</p>
      )}

      {items && items.length > 0 && (
        <div className="grid">
          {items.map((m) =>
            m.id === editingId ? (
              <EditManuscriptForm
                key={m.id}
                manuscript={m}
                onSaved={replace}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <ManuscriptCard key={m.id} item={m}>
                {myResearcherId === m.researcherId && (
                  <>
                    <button className="btn" onClick={() => setEditingId(m.id)}>
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDelete(m.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </ManuscriptCard>
            ),
          )}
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
