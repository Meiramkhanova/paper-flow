import { useState, type FormEvent } from 'react';
import { updateManuscript, type Manuscript } from '@/entities/manuscript';
import { toMessage } from '@/shared/api/http';
import { splitList } from '@/shared/lib/splitList';
import { Alert, type AlertMessage } from '@/shared/ui/Alert';

interface Props {
  manuscript: Manuscript;
  onSaved: (manuscript: Manuscript) => void;
  onCancel: () => void;
}

export function EditManuscriptForm({ manuscript, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    title: manuscript.title,
    abstract: manuscript.abstract,
    keywords: manuscript.keywords.join(', '),
    language: manuscript.language,
  });
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      onSaved(await updateManuscript(manuscript.id, { ...form, keywords: splitList(form.keywords) }));
    } catch (err) {
      setMessage({ type: 'error', text: toMessage(err) });
      setPending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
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

      <div className="actions">
        <button className="btn btn-primary" disabled={pending}>
          Save
        </button>
        <button type="button" className="btn" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}
