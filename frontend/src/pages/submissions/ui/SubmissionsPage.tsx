import { useEffect, useState } from 'react';
import { getManuscripts, type Manuscript } from '@/entities/manuscript';
import { getJournals, type Journal } from '@/entities/journal';
import {
  SubmissionCard,
  deleteSubmission,
  getSubmissions,
  type Submission,
} from '@/entities/submission';
import { CreateSubmissionForm } from '@/features/create-submission';
import { SubmissionStatusSelect } from '@/features/change-submission-status';
import { toMessage } from '@/shared/api/http';
import { Alert } from '@/shared/ui/Alert';
import { Spinner } from '@/shared/ui/Spinner';

interface Data {
  submissions: Submission[];
  manuscripts: Manuscript[];
  journals: Journal[];
}

export function SubmissionsPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getSubmissions(), getManuscripts(), getJournals()])
      .then(([submissions, manuscripts, journals]) => setData({ submissions, manuscripts, journals }))
      .catch((err) => setError(toMessage(err)));
  }, []);

  function updateList(update: (list: Submission[]) => Submission[]) {
    setData((prev) => (prev ? { ...prev, submissions: update(prev.submissions) } : prev));
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      await deleteSubmission(id);
      updateList((list) => list.filter((s) => s.id !== id));
    } catch (err) {
      setError(toMessage(err));
    }
  }

  if (error) return <Alert type="error" text={error} />;
  if (!data) return <Spinner />;

  return (
    <section className="stack">
      <h1>Submissions</h1>

      <CreateSubmissionForm
        manuscripts={data.manuscripts}
        journals={data.journals}
        onCreated={(s) => updateList((list) => [s, ...list])}
      />

      <div className="grid grid-cards">
        {data.submissions.map((s) => (
          <SubmissionCard key={s.id} item={s}>
            <SubmissionStatusSelect
              submission={s}
              onChanged={(next) =>
                updateList((list) =>
                  list.map((x) => (x.id === next.id ? next : x)),
                )
              }
            />
            <button
              className="btn btn-danger"
              onClick={() => handleDelete(s.id)}
            >
              Delete
            </button>
          </SubmissionCard>
        ))}
      </div>
    </section>
  );
}
