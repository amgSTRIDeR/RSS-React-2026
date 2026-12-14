import './errorBoundary.css';

interface Props {
  className?: string;
  onRetry: () => void;
}

export function ErrorFallback({ className = '', onRetry }: Props) {
  return (
    <section className={`panel terminal-failure ${className}`}>
      <h2 className="panel-title">System failure</h2>

      <div className="terminal-failure-icon" aria-hidden="true">
        ⚠
      </div>

      <h3>TERMINAL OFFLINE</h3>

      <p role="alert">An unexpected error occurred. Try restoring the terminal.</p>

      <button className="primary" type="button" onClick={onRetry}>
        TRY AGAIN
      </button>
    </section>
  );
}
