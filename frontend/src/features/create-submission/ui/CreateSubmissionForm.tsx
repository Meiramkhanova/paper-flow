import { useState, type FormEvent } from 'react';
import { createSubmission, SUBMISSION_STATUSES, type Submission, type SubmissionStatus } from '@/entities/submission';
import type { Manuscript } from '@/entities/manuscript';
import type { Journal } from '@/entities/journal';
import { toMessage } from '@/shared/api/http';
import { Alert, type AlertMessage } from '@/shared/ui/Alert';

interface Props {
  manuscripts: Manuscript[];
  journals: Journal[];
  onCreated: (submission: Submission) => void;
}

export function CreateSubmissionForm({ manuscripts, journals, onCreated }: Props) {
  const [form, setForm] = useState({
    manuscriptId: String(manuscripts[0]?.id ?? ''),
    journalId: String(journals[0]?.id ?? ''),
    status: 'SUBMITTED' as SubmissionStatus,
    editorComment: '',
  });
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setPending(true);
    try {
      onCreated(
        await createSubmission({
          manuscriptId: Number(form.manuscriptId),
          journalId: Number(form.journalId),
          status: form.status,
          editorComment: form.editorComment.trim() || null,
        }),
      );
      setForm({ ...form, editorComment: '' });
    } catch (err) {
      setMessage({ type: 'error', text: toMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>New submission</h2>
      {message && <Alert {...message} />}

      <label className="field">
        Manuscript
        <select
          value={form.manuscriptId}
          onChange={(e) => setForm({ ...form, manuscriptId: e.target.value })}
          disabled={pending}
        >
          {manuscripts.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Journal
        <select
          value={form.journalId}
          onChange={(e) => setForm({ ...form, journalId: e.target.value })}
          disabled={pending}
        >
          {journals.map((j) => (
            <option key={j.id} value={j.id}>
              {j.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Status
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as SubmissionStatus })}
          disabled={pending}
        >
          {SUBMISSION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Editor comment (optional)
        <input
          value={form.editorComment}
          onChange={(e) => setForm({ ...form, editorComment: e.target.value })}
          disabled={pending}
        />
      </label>

      <button className="btn btn-primary" disabled={pending || !manuscripts.length || !journals.length}>
        Create
      </button>
    </form>
  );
}
