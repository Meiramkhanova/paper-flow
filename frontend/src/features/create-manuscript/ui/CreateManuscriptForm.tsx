import { useState, type FormEvent } from 'react';
import { createManuscript, type Manuscript } from '@/entities/manuscript';
import { toMessage } from '@/shared/api/http';
import { splitList } from '@/shared/lib/splitList';
import { Alert, type AlertMessage } from '@/shared/ui/Alert';

interface Props {
  researcherId: number;
  onCreated: (manuscript: Manuscript) => void;
}

const EMPTY_FORM = { title: '', abstract: '', keywords: '', language: 'en' };

export function CreateManuscriptForm({ researcherId, onCreated }: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      const created = await createManuscript({
        ...form,
        keywords: splitList(form.keywords),
        researcherId,
      });
      onCreated(created);
      setForm(EMPTY_FORM);
    } catch (err) {
      setMessage({ type: 'error', text: toMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>New manuscript</h2>
      {message && <Alert {...message} />}

      <label className="field">
        Title
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          disabled={pending}
        />
      </label>

      <label className="field">
        Abstract
        <textarea
          required
          rows={3}
          value={form.abstract}
          onChange={(e) => setForm({ ...form, abstract: e.target.value })}
          disabled={pending}
        />
      </label>

      <label className="field">
        Keywords (comma-separated)
        <input
          required
          value={form.keywords}
          onChange={(e) => setForm({ ...form, keywords: e.target.value })}
          disabled={pending}
        />
      </label>

      <label className="field">
        Language
        <input
          required
          value={form.language}
          onChange={(e) => setForm({ ...form, language: e.target.value })}
          disabled={pending}
        />
      </label>

      <button className="btn btn-primary" disabled={pending}>
        Create
      </button>
    </form>
  );
}
