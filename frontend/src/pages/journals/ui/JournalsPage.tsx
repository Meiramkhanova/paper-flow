import { useEffect, useState } from 'react';
import { JournalCard, getJournals, type Journal } from '@/entities/journal';
import { toMessage } from '@/shared/api/http';
import { Alert } from '@/shared/ui/Alert';
import { Spinner } from '@/shared/ui/Spinner';

export function JournalsPage() {
  const [journals, setJournals] = useState<Journal[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJournals()
      .then(setJournals)
      .catch((err) => setError(toMessage(err)));
  }, []);

  if (error) return <Alert type="error" text={error} />;
  if (!journals) return <Spinner />;

  return (
    <section className="stack">
      <h1>Journals</h1>
      <div className="grid">
        {journals.map((journal) => (
          <JournalCard key={journal.id} journal={journal} />
        ))}
      </div>
    </section>
  );
}
