import { useState } from "react";

import {
  Search,
  ArrowRight,
  Clock3,
  X,
  ScanLine,
} from "lucide-react";

import {
  normalizeTrackingNumber,
  isValidTrackingNumber,
} from "../../utils/trackingUtils";

import {
  removeStorage,
} from "../../utils/storage";

export default function TrackingSearch({
  initialNumber = "",
  onSearch,
  busy = false,
  recentNumbers = [],
  onClearHistory,
}) {
  const [input, setInput] =
    useState(initialNumber);

  const [error, setError] =
    useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const number =
      normalizeTrackingNumber(input);

    if (!isValidTrackingNumber(number)) {
      setError(
        "Enter a valid tracking number containing 4–60 letters, numbers or hyphens."
      );

      return;
    }

    setError("");
    setInput(number);

    onSearch(number);
  }

  function selectRecent(number) {
    setInput(number);
    setError("");
    onSearch(number);
  }

  function clearHistory() {
    removeStorage("recent-tracking");
    onClearHistory?.();
  }

  return (
    <section className="surface-card tracking-search-panel">
      <div className="tracking-search-heading">
        <div className="section-icon theme-blue">
          <ScanLine size={24} />
        </div>

        <div>
          <h2>Find your shipment</h2>

          <p>
            Enter your ParcelFlow tracking number
            to retrieve its latest status.
          </p>
        </div>
      </div>

      <form
        className="tracking-search-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div
          className={`advanced-tracking-input ${
            error
              ? "advanced-tracking-input-error"
              : ""
          }`}
        >
          <Search size={21} />

          <input
            type="text"
            value={input}
            onChange={(event) => {
              setInput(
                event.target.value.toUpperCase()
              );

              setError("");
            }}
            placeholder="e.g. PF-DEMO-1004"
            aria-label="Parcel tracking number"
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? "tracking-search-error"
                : undefined
            }
            autoComplete="off"
            spellCheck={false}
            maxLength={60}
          />

          {input && (
            <button
              type="button"
              className="icon-button"
              aria-label="Clear tracking number"
              onClick={() => {
                setInput("");
                setError("");
              }}
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          className="btn btn-primary"
          type="submit"
          disabled={busy}
        >
          {busy
            ? "Tracking..."
            : "Track parcel"}

          <ArrowRight size={18} />
        </button>
      </form>

      {error && (
        <p
          className="tracking-field-error"
          id="tracking-search-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {recentNumbers.length > 0 && (
        <div className="advanced-recent-tracking">
          <div className="section-heading">
            <div className="recent-heading">
              <Clock3 size={16} />

              <strong>
                Recently tracked
              </strong>
            </div>

            <button
              type="button"
              className="text-link"
              onClick={clearHistory}
            >
              Clear history
            </button>
          </div>

          <div className="tracking-chips">
            {recentNumbers.map((number) => (
              <button
                key={number}
                type="button"
                className="tracking-chip"
                onClick={() =>
                  selectRecent(number)
                }
              >
                {number}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}