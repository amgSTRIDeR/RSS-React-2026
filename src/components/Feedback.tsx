interface FeedbackProps {
  title: string;
  message: string;
  action?: { label: string; onclick: () => void };
}

export function Loading({ detail = false }: { detail?: boolean }) {
  return (
    <output className="feedback loading">
      <span className="portal-loader" aria-hidden="true" />
      <strong>{detail ? 'Inspecting passenger…' : 'Opening a portal…'}</strong>
      <span>{detail ? 'Please keep your hands visible.' : 'A 20-minute adventure. Probably.'}</span>
    </output>
  );
}

export function Feedback({ title, message, action }: FeedbackProps) {
  return (
    <div className="feedback">
      <span className="feedback-emblem" aria-hidden="true">
        ⚠
      </span>
      <h2>{title}</h2>
      <p>{message}</p>
      {action && (
        <button type="button" className="primary-button" onClick={action.onclick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
