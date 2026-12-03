import {
  useRef,
  useState,
} from "react";

import {
  Truck,
  TriangleAlert,
  LockKeyhole,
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
  STATUS_DESCRIPTIONS,
} from "../../data/operations";

export default function StatusUpdateForm({
  shipment,
  allowedStatuses = [],
  onUpdated,
  disabled = false,
  onBusyChange,
}) {
  const [status, setStatus] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [exceptionReason, setExceptionReason] =
    useState("");

  const [delayDays, setDelayDays] =
    useState("1");

  const [errors, setErrors] =
    useState({});

  const [submitting, setSubmitting] =
    useState(false);

  const [uncertain, setUncertain] =
    useState(false);

  const lock = useRef(false);

  function changeStatus(value) {
    setStatus(value);

    setDescription(
      STATUS_DESCRIPTIONS[value] || ""
    );

    setErrors({});
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      lock.current ||
      disabled ||
      uncertain
    ) {
      return;
    }

    const validation = {};

    if (!allowedStatuses.includes(status)) {
      validation.status =
        "Select a permitted next status.";
    }

    if (!location.trim()) {
      validation.location =
        "Checkpoint location is required.";
    }

    if (location.trim().length > 200) {
      validation.location =
        "Location cannot exceed 200 characters.";
    }

    if (status === "Delayed") {
      if (!exceptionReason.trim()) {
        validation.exceptionReason =
          "Provide the reason for the delay.";
      }

      const days = Number(delayDays);

      if (
        !Number.isInteger(days) ||
        days < 1 ||
        days > 30
      ) {
        validation.delayDays =
          "Enter a whole number from 1 to 30.";
      }
    }

    setErrors(validation);

    if (Object.keys(validation).length) {
      return;
    }

    if (status === "Cancelled") {
      const confirmed = window.confirm(
        "Cancel this shipment? This action ends its delivery workflow."
      );

      if (!confirmed) {
        return;
      }
    }

    const payload = {
      status,
      location: location.trim(),
      description: description.trim(),
    };

    if (status === "Delayed") {
      payload.exceptionReason =
        exceptionReason.trim();

      payload.delayDays =
        Number(delayDays);
    }

    lock.current = true;
    setSubmitting(true);
    onBusyChange?.(true);

    try {
      const result =
        await shipmentService.updateStatus(
          shipment._id,
          payload
        );

      setStatus("");
      setLocation("");
      setDescription("");
      setExceptionReason("");
      setDelayDays("1");

      toast.success(
        `Shipment updated to ${status}.`
      );

      onUpdated(result);
    } catch (error) {
      const ambiguous =
        !error.response ||
        error.response.status >= 500;

      if (ambiguous) {
        setUncertain(true);
      }

      setErrors({
        submit: ambiguous
          ? "The update could not be confirmed. Close and reopen shipment details before attempting another update."
          : getApiError(error),
      });
    } finally {
      lock.current = false;
      setSubmitting(false);
      onBusyChange?.(false);
    }
  }

  return (
    <section className="surface-card operation-form-card">
      <div className="booking-section-heading">
        <div className="section-icon theme-blue">
          <Truck size={22} />
        </div>

        <div>
          <h2>Update shipment status</h2>

          <p className="booking-muted">
            Record the next delivery checkpoint.
          </p>
        </div>
      </div>

      {allowedStatuses.length === 0 ? (
        <div className="operation-terminal-note">
          <LockKeyhole size={21} />

          <div>
            <strong>
              No permitted status transitions
            </strong>

            <p>
              This shipment has no available
              next delivery stage.
            </p>
          </div>
        </div>
      ) : (
        <form
          className="operation-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <fieldset
            disabled={
              submitting ||
              disabled ||
              uncertain
            }
            className="operation-form-fields"
          >
            <FormField
              label="Next shipment status"
              type="select"
              name="next-status"
              value={status}
              options={allowedStatuses}
              onChange={changeStatus}
              error={errors.status}
              required
            />

            <FormField
              label="Checkpoint location"
              name="checkpoint-location"
              value={location}
              onChange={setLocation}
              placeholder="e.g. Jaipur Distribution Centre"
              error={errors.location}
              maxLength={200}
              required
            />

            <FormField
              label="Event description"
              name="event-description"
              type="textarea"
              value={description}
              onChange={setDescription}
              maxLength={500}
              placeholder="Describe the delivery event"
            />

            {status === "Delayed" && (
              <div className="operation-delay-fields">
                <div className="booking-warning">
                  <TriangleAlert size={19} />

                  <span>
                    Recording a delay will update
                    the expected delivery date.
                  </span>
                </div>

                <FormField
                  label="Delay reason"
                  name="exception-reason"
                  type="textarea"
                  value={exceptionReason}
                  onChange={setExceptionReason}
                  error={errors.exceptionReason}
                  maxLength={500}
                  required
                />

                <FormField
                  label="Additional delivery days"
                  name="delay-days"
                  type="number"
                  value={delayDays}
                  onChange={setDelayDays}
                  min="1"
                  max="30"
                  step="1"
                  error={errors.delayDays}
                  required
                />
              </div>
            )}
          </fieldset>

          {errors.submit && (
            <div
              className="booking-submit-error"
              role="alert"
            >
              {errors.submit}
            </div>
          )}

          <button
            type="submit"
            className={
              status === "Cancelled"
                ? "btn operations-danger-button"
                : "btn btn-primary"
            }
            disabled={
              submitting ||
              disabled ||
              uncertain ||
              !status
            }
          >
            {submitting ? (
              <LoaderCircle
                size={18}
                className="rotate-animation"
              />
            ) : (
              <Truck size={18} />
            )}

            {submitting
              ? "Updating..."
              : status === "Cancelled"
                ? "Cancel shipment"
                : "Update shipment"}
          </button>
        </form>
      )}
    </section>
  );
}