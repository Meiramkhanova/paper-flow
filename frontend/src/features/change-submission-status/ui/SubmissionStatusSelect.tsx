import { useState, type ChangeEvent } from "react";
import {
  SUBMISSION_STATUSES,
  updateSubmissionStatus,
  type Submission,
  type SubmissionStatus,
} from "@/entities/submission";
import { toMessage } from "@/shared/api/http";
import { Alert, type AlertMessage } from "@/shared/ui/Alert";

interface Props {
  submission: Submission;
  onChanged: (submission: Submission) => void;
}

export function SubmissionStatusSelect({ submission, onChanged }: Props) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<AlertMessage | null>(null);

  async function handleChange(e: ChangeEvent<HTMLSelectElement>) {
    setMessage(null);
    setPending(true);
    try {
      onChanged(
        await updateSubmissionStatus(
          submission.id,
          e.target.value as SubmissionStatus,
        ),
      );
    } catch (err) {
      setMessage({ type: "error", text: toMessage(err) });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <select
        value={submission.status}
        onChange={handleChange}
        disabled={pending}
      >
        {SUBMISSION_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      {message && <Alert {...message} />}
    </>
  );
}
