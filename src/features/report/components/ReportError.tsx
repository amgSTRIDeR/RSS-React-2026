interface Props {
  message: string;
  onRetry: () => void;
}

export function ReportError({ message, onRetry }: Props) {
  return (
    <div role="alert" className="loading error">
      <span>{message}</span>

      <button className="primary" type="button" onClick={onRetry}>
        RETRY
      </button>
    </div>
  );
}
