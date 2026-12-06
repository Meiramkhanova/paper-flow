import { useEffect, useState } from "react";
import { useSession } from "@/entities/session";
import { getManuscripts, type Manuscript } from "@/entities/manuscript";
import { getJournals, type Journal } from "@/entities/journal";
import {
  SUBMISSION_STATUSES,
  SubmissionCard,
  deleteSubmission,
  getSubmissions,
  type Submission,
} from "@/entities/submission";
import { CreateSubmissionForm } from "@/features/create-submission";
import { SubmissionStatusSelect } from "@/features/change-submission-status";
import { toMessage } from "@/shared/api/http";
import type { ListMeta } from "@/shared/api/types";
import { useListQuery } from "@/shared/lib/useListQuery";
import { Alert } from "@/shared/ui/Alert";
import { ListToolbar } from "@/shared/ui/ListToolbar";
import { Pagination } from "@/shared/ui/Pagination";
import { Spinner } from "@/shared/ui/Spinner";

export function SubmissionsPage() {
  const { user } = useSession();
  const { query, setQuery } = useListQuery({
    defaultSort: "submittedAt",
    defaultOrder: "desc",
  });
  const [items, setItems] = useState<Submission[] | null>(null);
  const [meta, setMeta] = useState<ListMeta | null>(null);
  const [manuscripts, setManuscripts] = useState<Manuscript[]>([]);
  const [journals, setJournals] = useState<Journal[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    Promise.all([
      getManuscripts({ mine: true, limit: 50 }),
      getJournals({ limit: 50 }),
    ])
      .then(([ms, js]) => {
        setManuscripts(ms.items);
        setJournals(js.items);
      })
      .catch((err) => setError(toMessage(err)));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    getSubmissions({
      q: query.q || undefined,
      status: query.status || undefined,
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
      await deleteSubmission(id);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(toMessage(err));
    }
  }

  const myResearcherId = user?.researcher?.id;

  function isMine(submission: Submission) {
    return submission.manuscript?.researcherId === myResearcherId;
  }

  return (
    <section className="stack">
      <h1>Submissions</h1>
      {error && <Alert type="error" text={error} />}

      {manuscripts.length > 0 && journals.length > 0 && (
        <CreateSubmissionForm
          manuscripts={manuscripts}
          journals={journals}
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
          { value: "submittedAt", label: "Submitted" },
          { value: "status", label: "Status" },
          { value: "createdAt", label: "Created" },
          { value: "id", label: "ID" },
        ]}
        onSearch={(q) => setQuery({ q, page: 1 })}
        onSort={(sort) => setQuery({ sort, page: 1 })}
        onOrder={(order) => setQuery({ order, page: 1 })}
      >
        <label className="field">
          Status
          <select
            value={query.status}
            onChange={(e) => setQuery({ status: e.target.value, page: 1 })}
          >
            <option value="">All</option>
            {SUBMISSION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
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
        <p className="muted">No submissions found</p>
      )}

      {items && items.length > 0 && (
        <div className="grid">
          {items.map((s) => (
            <SubmissionCard key={s.id} item={s}>
              {isMine(s) && (
                <>
                  <SubmissionStatusSelect
                    submission={s}
                    onChanged={(next) =>
                      setItems((list) =>
                        list?.map((x) => (x.id === next.id ? next : x)) ?? null,
                      )
                    }
                  />
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(s.id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </SubmissionCard>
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
