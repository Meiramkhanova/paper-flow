import { useEffect, useState } from 'react';
import { useSession } from '@/entities/session';
import {
  ManuscriptCard,
  deleteManuscript,
  getManuscripts,
  type Manuscript,
} from '@/entities/manuscript';
import { CreateManuscriptForm } from '@/features/create-manuscript';
import { EditManuscriptForm } from '@/features/edit-manuscript';
import { toMessage } from '@/shared/api/http';
import { Alert } from '@/shared/ui/Alert';
import { Spinner } from '@/shared/ui/Spinner';

export function ManuscriptsPage() {
  const { user } = useSession();
  const [items, setItems] = useState<Manuscript[] | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getManuscripts()
      .then(setItems)
      .catch((err) => setError(toMessage(err)));
  }, []);

  async function handleDelete(id: number) {
    setError(null);
    try {
      await deleteManuscript(id);
      setItems((prev) => prev?.filter((m) => m.id !== id) ?? null);
    } catch (err) {
      setError(toMessage(err));
    }
  }

  function replace(updated: Manuscript) {
    setItems((prev) => prev?.map((m) => (m.id === updated.id ? updated : m)) ?? null);
    setEditingId(null);
  }

  return (
    <section className="stack">
      <h1>Manuscripts</h1>
      {error && <Alert type="error" text={error} />}

      {user?.researcher && (
        <CreateManuscriptForm
          researcherId={user.researcher.id}
          onCreated={(m) => setItems((prev) => [m, ...(prev ?? [])])}
        />
      )}

      {!items && !error && <Spinner />}

      {items && (
        <div className="grid grid-cards">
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
                <button className="btn" onClick={() => setEditingId(m.id)}>
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(m.id)}
                >
                  Delete
                </button>
              </ManuscriptCard>
            ),
          )}
        </div>
      )}
    </section>
  );
}
