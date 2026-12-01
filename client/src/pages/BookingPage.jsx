import {
  useRef,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  PackageCheck,
  RotateCcw,
  CircleAlert,
  Save,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import PageHeader from "../components/common/PageHeader";

import BookingStepper from "../components/booking/BookingStepper";
import AddressStep from "../components/booking/AddressStep";
import ParcelStep from "../components/booking/ParcelStep";
import PriceSummary from "../components/booking/PriceSummary";
import ReviewStep from "../components/booking/ReviewStep";
import BookingSuccess from "../components/booking/BookingSuccess";

import useBooking from "../hooks/useBooking";
import useBookingOptions from "../hooks/useBookingOptions";
import useShippingEstimate from "../hooks/useShippingEstimate";

import {
  shipmentService,
} from "../services/shipmentService";

import {
  getApiError,
} from "../services/api";

import {
  validateAddresses,
  validateBooking,
  createBookingPayload,
  hasErrors,
} from "../utils/bookingValidation";

import "../../src/styles/booking.css";

function BookingWorkspace({
  preferredService,
}) {
  const options = useBookingOptions();

  const form = useBooking(
    preferredService,
    options.constants
  );

  const {
    booking,
    step,
    errors,
  } = form;

  const [confirmed, setConfirmed] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [submitError, setSubmitError] =
    useState("");

  const [uncertain, setUncertain] =
    useState(false);

  const [shipment, setShipment] =
    useState(null);

  const submissionLock = useRef(false);

  const stepHeadingRef = useRef(null);

  const estimateState =
    useShippingEstimate(
      booking,
      options.constants,
      !shipment && step >= 2
    );

  function scrollToStep() {
    requestAnimationFrame(() => {
      stepHeadingRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function focusFirstError() {
    requestAnimationFrame(() => {
      const invalidInput =
        document.querySelector(
          '.booking-page [aria-invalid="true"]'
        );

      if (invalidInput) {
        invalidInput.focus();
      }
    });
  }

  function handleNext() {
    setSubmitError("");

    if (
      step === 2 &&
      !estimateState.estimate
    ) {
      const advanced = form.nextStep();

      if (advanced) {
        form.goToStep(2);

        toast.error(
          "A valid shipping estimate is required."
        );
      } else {
        toast.error(
          "Please correct the highlighted fields."
        );

        focusFirstError();
      }

      return;
    }

    if (form.nextStep()) {
      setConfirmed(false);

      scrollToStep();
    } else {
      toast.error(
        "Please correct the highlighted fields."
      );

      focusFirstError();
    }
  }

  function handleEdit(targetStep) {
    if (submitting || uncertain) {
      return;
    }

    setConfirmed(false);

    setSubmitError("");

    form.goToStep(targetStep);

    scrollToStep();
  }

  function handleReset() {
    if (submitting || uncertain) {
      return;
    }

    const shouldReset = window.confirm(
      "Clear the current shipment form and draft?"
    );

    if (!shouldReset) {
      return;
    }

    form.resetBooking();

    setConfirmed(false);
    setSubmitError("");

    toast.success(
      "Booking form cleared."
    );

    scrollToStep();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || uncertain) {
      return;
    }

    if (step < 3) {
      handleNext();
      return;
    }

    if (submissionLock.current) {
      return;
    }

    const validationErrors =
      validateBooking(
        booking,
        options.constants
      );

    if (hasErrors(validationErrors)) {
      const addressErrors =
        validateAddresses(booking);

      form.goToStep(
        hasErrors(addressErrors) ? 1 : 2
      );

      form.setErrors(validationErrors);

      toast.error(
        "Please correct the shipment details."
      );

      focusFirstError();

      return;
    }

    if (!confirmed) {
      toast.error(
        "Please confirm your shipment details."
      );

      return;
    }

    if (
      estimateState.loading ||
      estimateState.error ||
      !estimateState.estimate
    ) {
      toast.error(
        "Please obtain a valid shipping estimate first."
      );

      return;
    }

    submissionLock.current = true;

    setSubmitting(true);
    setSubmitError("");

    try {
      const payload =
        createBookingPayload(booking);

      const created =
        await shipmentService.create(
          payload
        );

      form.finishBooking();

      setShipment(created);

      toast.success(
        "Shipment booked successfully!"
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      const ambiguousFailure =
        !error.response ||
        error.response.status >= 500;

      const message = ambiguousFailure
        ? "The booking result could not be confirmed. Check the dashboard for your shipment before trying again, to avoid duplicate bookings."
        : getApiError(
            error,
            "Unable to create shipment."
          );

      setSubmitError(message);

      if (ambiguousFailure) {
        setUncertain(true);
      }

      toast.error(message);
    } finally {
      submissionLock.current = false;

      setSubmitting(false);
    }
  }

  function handleBookAnother() {
    form.resetBooking();

    setShipment(null);
    setConfirmed(false);
    setSubmitError("");
    setUncertain(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  if (shipment) {
    return (
      <div className="booking-page page-stack">
        <PageHeader
          eyebrow="SHIPMENT MANAGEMENT"
          title="Booking Confirmation"
          description="Your new shipment has been registered in ParcelFlow."
        />

        <BookingSuccess
          shipment={shipment}
          onBookAnother={handleBookAnother}
        />
      </div>
    );
  }

  return (
    <div className="booking-page page-stack">
      <PageHeader
        eyebrow="SHIPMENT MANAGEMENT"
        title="Shipment Booking"
        description="Create a shipment, calculate delivery charges and generate a tracking number."
        actions={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={
              submitting || uncertain
            }
          >
            <RotateCcw size={16} />
            Reset form
          </button>
        }
      />

      <BookingStepper
        currentStep={step}
        onStepChange={handleEdit}
      />

      {options.error && (
        <div
          className="booking-warning"
          role="alert"
        >
          <CircleAlert size={19} />

          <span>{options.error}</span>

          <button
            type="button"
            className="text-link"
            onClick={options.refresh}
          >
            Retry
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="booking-layout">
          <div className="booking-main-column">
            <div
              ref={stepHeadingRef}
              className="booking-scroll-anchor"
            />

            {step === 1 && (
              <AddressStep
                booking={booking}
                errors={errors}
                addresses={options.addresses}
                loadingAddresses={options.loading}
                onChange={form.updateContact}
                onSelectAddress={form.applyAddress}
              />
            )}

            {step === 2 && (
              <ParcelStep
                booking={booking}
                constants={options.constants}
                errors={errors}
                onParcelChange={
                  form.updateParcel
                }
                onParcelFieldsChange={
                  form.updateParcelFields
                }
                onServiceChange={
                  form.updateDeliveryOption
                }
                onInstructionsChange={
                  form.updateInstructions
                }
              />
            )}

            {step === 3 && (
              <ReviewStep
                booking={booking}
                estimate={
                  estimateState.estimate
                }
                onEdit={handleEdit}
                confirmed={confirmed}
                onConfirmChange={
                  setConfirmed
                }
              />
            )}

            {submitError && (
              <div
                className="booking-submit-error"
                role="alert"
              >
                <CircleAlert size={21} />

                <span>{submitError}</span>
              </div>
            )}

            {uncertain && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  window.open("/", "_blank", "noopener,noreferrer")
                }
              >
                Open dashboard to verify booking
              </button>
            )}

            <div className="booking-actions">
              <div className="booking-draft-note">
                <Save size={17} />

                <span>
                  Parcel preferences saved locally
                </span>
              </div>

              <div className="booking-action-buttons">
                {step > 1 && (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={() =>
                      handleEdit(step - 1)
                    }
                    disabled={
                      submitting || uncertain
                    }
                  >
                    <ArrowLeft size={17} />
                    Back
                  </button>
                )}

                {step < 3 ? (
                  <button
                    type="submit"
                    className="btn btn-primary"
                  >
                    {step === 1
                      ? "Continue to parcel"
                      : "Review shipment"}

                    <ArrowRight size={18} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      submitting ||
                      uncertain ||
                      !confirmed ||
                      !estimateState.estimate ||
                      estimateState.loading
                    }
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle
                          size={19}
                          className="rotate-animation"
                        />

                        Creating shipment...
                      </>
                    ) : (
                      <>
                        <PackageCheck size={19} />
                        Confirm booking
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <PriceSummary
            booking={booking}
            estimateState={estimateState}
          />
        </div>
      </form>
    </div>
  );
}

export default function BookingPage() {
  const [params] = useSearchParams();

  const preferredService =
    params.get("service") || "";

  return (
    <BookingWorkspace
      key={preferredService}
      preferredService={preferredService}
    />
  );
}