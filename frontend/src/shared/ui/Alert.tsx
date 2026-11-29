export interface AlertMessage {
  type: 'error' | 'success';
  text: string;
}

export function Alert({ type, text }: AlertMessage) {
  return <div className={`alert alert-${type}`}>{text}</div>;
}
