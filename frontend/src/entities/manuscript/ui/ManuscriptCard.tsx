import type { ReactNode } from "react";
import type { Manuscript } from "../model/types";

interface Props {
  item: Manuscript;
  children?: ReactNode;
}

export function ManuscriptCard({ item, children }: Props) {
  return (
    <article className="card">
      <h3>{item.title}</h3>
      <p className="muted">
        {item.researcher?.fullName ?? `Researcher #${item.researcherId}`} ·{" "}
        {item.language}
      </p>
      <p>{item.abstract}</p>
      <div className="tags">
        {item.keywords.map((keyword) => (
          <span key={keyword} className="tag">
            {keyword}
          </span>
        ))}
      </div>
      <div className="actions">{children}</div>
    </article>
  );
}
