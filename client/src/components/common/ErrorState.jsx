import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export default function ErrorState({
  message,
  onRetry,
}) {
  return (
    <div className="error-state" role="alert">
      <div className="error-icon">
        <AlertCircle size={30} />
      </div>

      <h3>Unable to load information</h3>

      <p>{message}</p>

      {onRetry && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRetry}
        >
          <RefreshCw size={16} />
          Try again
        </button>
      )}
    </div>
  );
}