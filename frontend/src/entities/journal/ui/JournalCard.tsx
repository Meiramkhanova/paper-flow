import { useState } from "react";
import { toMessage } from "@/shared/api/http";
import { Alert } from "@/shared/ui/Alert";
import { Spinner } from "@/shared/ui/Spinner";
import { getRequirements } from "../api/journalApi";
import type { Journal, JournalRequirement } from "../model/types";

interface Props {
  journal: Journal;
}

export function JournalCard({ journal }: Props) {
  const [open, setOpen] = useState(false);
  const [requirements, setRequirements] = useState<JournalRequirement[] | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && requirements === null) {
      try {
        setRequirements(await getRequirements(journal.id));
      } catch (err) {
        setError(toMessage(err));
      }
    }
  }

  return (
    <article className="card">
      <h3>{journal.name}</h3>
      <p className="muted">
        {journal.publisher} · {journal.subjectArea}
      </p>
      <a href={journal.website} target="_blank" rel="noreferrer">
        Website
      </a>

      <div className="actions">
        <button className="btn" onClick={toggle}>
          {open ? "Hide requirements" : "Show requirements"}
        </button>
      </div>

      {open && (
        <div className="card-extra">
          {error ? (
            <Alert type="error" text={error} />
          ) : requirements === null ? (
            <Spinner />
          ) : (
            <ul>
              {requirements.map((r) => (
                <li key={r.id}>
                  <strong>{r.title}</strong>{" "}
                  {r.isMandatory ? "(mandatory)" : "(optional)"}
                  <p className="muted">{r.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}
