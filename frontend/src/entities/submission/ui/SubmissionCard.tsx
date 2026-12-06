import type { ReactNode } from "react";
import type { Submission } from "../model/types";

interface Props {
  item: Submission;
  children?: ReactNode;
}

export function SubmissionCard({ item, children }: Props) {
  return (
    <article className="card">
      <h3>{item.manuscript?.title ?? `Manuscript #${item.manuscriptId}`}</h3>
      <p className="muted">
        {item.journal?.name ?? `Journal #${item.journalId}`} ·{" "}
        {new Date(item.submittedAt).toLocaleDateString()}
      </p>
      {item.editorComment && <p className="card-text">{item.editorComment}</p>}

      <div className="card-footer">
        <span className="badge">{item.status}</span>
        {children ? <div className="actions">{children}</div> : null}
      </div>
    </article>
  );
}
