import { Check } from "lucide-react";

import {
  BOOKING_STEPS,
} from "../../data/booking";

export default function BookingStepper({
  currentStep,
  onStepChange,
}) {
  return (
    <nav
      className="booking-stepper surface-card"
      aria-label="Booking progress"
    >
      {BOOKING_STEPS.map((step) => {
        const completed =
          currentStep > step.number;

        const active =
          currentStep === step.number;

        return (
          <div
            key={step.number}
            className={[
              "booking-step-item",
              completed ? "step-completed" : "",
              active ? "step-active" : "",
            ].join(" ")}
          >
            <button
              type="button"
              className="step-button"
              disabled={!completed}
              onClick={() =>
                onStepChange(step.number)
              }
              aria-current={
                active ? "step" : undefined
              }
            >
              <span className="step-number">
                {completed ? (
                  <Check size={20} />
                ) : (
                  step.number
                )}
              </span>

              <span className="step-text">
                <strong>
                  {step.title}
                </strong>

                <small>
                  {step.description}
                </small>
              </span>
            </button>

            {step.number < BOOKING_STEPS.length && (
              <span className="step-connector" />
            )}
          </div>
        );
      })}
    </nav>
  );
}