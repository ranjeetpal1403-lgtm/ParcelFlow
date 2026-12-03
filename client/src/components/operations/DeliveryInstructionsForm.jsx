import {
  useRef,
  useState,
} from "react";

import {
  FileText,
  Save,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import FormField from "../booking/FormField";

import {
  shipmentService,
} from "../../services/shipmentService";

import {
  getApiError,
} from "../../services/api";

import {
  TERMINAL_STATUSES,
} from "../../data/operations";

export default function DeliveryInstructionsForm({
  shipment,
  onUpdated,
  disabled = false,
  onBusyChange,
}) {
  const [instructions, setInstructions] =
    useState(
      shipment.deliveryInstructions || ""
    );

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const lock = useRef(false);

  const terminal =
    TERMINAL_STATUSES.includes(
      shipment.status
    );

  const changed =
    instructions !==
    (shipment.deliveryInstructions || "");

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      lock.current ||
      disabled ||
      terminal ||
      !changed
    ) {
      return;
    }

    if (instructions.length > 500) {
      setError(
        "Instructions cannot exceed 500 characters."
      );

      return;
    }

    lock.current = true;
    setSaving(true);
    setError("");
    onBusyChange?.(true);

    try {
      const updated =
        await shipmentService.updateInstructions(
          shipment._id,
          instructions.trim()
        );

      toast.success(
        "Delivery instructions updated."
      );

      onUpdated({
        data: updated,
      });
    } catch (error) {
      setError(getApiError(error));
    } finally {
      lock.current = false;
      setSaving(false);
      onBusyChange?.(false);
    }
  }

  return (
    <section className="surface-card operation-form-card">
      <div className="booking-section-heading">
        <div className="section-icon theme-purple">
          <FileText size={22} />
        </div>

        <div>
          <h2>Delivery instructions</h2>

          <p className="booking-muted">
            Update special delivery preferences.
          </p>
        </div>
      </div>

      <form
        className="operation-form"
        onSubmit={handleSubmit}
      >
        <FormField
          label="Special instructions"
          type="textarea"
          name="operations-instructions"
          value={instructions}
          onChange={setInstructions}
          maxLength={500}
          disabled={
            terminal ||
            saving ||
            disabled
          }
          hint={
            terminal
              ? "Instructions are read-only for completed or cancelled shipments."
              : `${instructions.length}/500 characters`
          }
        />

        {error && (
          <p
            className="field-error"
            role="alert"
          >
            {error}
          </p>
        )}

        {!terminal && (
          <button
            type="submit"
            className="btn btn-secondary"
            disabled={
              saving ||
              disabled ||
              !changed
            }
          >
            {saving ? (
              <LoaderCircle
                size={17}
                className="rotate-animation"
              />
            ) : (
              <Save size={17} />
            )}

            {saving
              ? "Saving..."
              : "Save instructions"}
          </button>
        )}
      </form>
    </section>
  );
}