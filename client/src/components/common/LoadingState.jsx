export default function LoadingState({
  message = "Loading your workspace...",
}) {
  return (
    <div
      className="loading-state"
      role="status"
      aria-live="polite"
    >
      <div className="spinner" />

      <p>{message}</p>
    </div>
  );
}