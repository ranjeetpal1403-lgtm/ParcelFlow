import {
  Truck,
  Zap,
  Crown,
  CircleCheck,
  Circle,
} from "lucide-react";

import {
  DELIVERY_OPTIONS,
} from "../../data/booking";

const ICONS = {
  Standard: Truck,
  Express: Zap,
  Priority: Crown,
};

export default function DeliveryOptions({
  value,
  onChange,
  supportedOptions,
  error,
}) {
  const options = DELIVERY_OPTIONS.filter(
    (item) =>
      !supportedOptions ||
      supportedOptions.includes(item.name)
  );

  return (
    <section className="surface-card booking-section">
      <div className="section-heading">
        <div>
          <h2>Delivery service</h2>

          <p>
            Choose the speed that suits your shipment.
          </p>
        </div>
      </div>

      <div
        className="delivery-options-grid"
        role="radiogroup"
        aria-label="Delivery service"
      >
        {options.map((option) => {
          const Icon = ICONS[option.name];

          const selected =
            value === option.name;

          return (
            <label
              key={option.name}
              className={[
                "delivery-option-card",
                selected
                  ? "delivery-option-selected"
                  : "",
              ].join(" ")}
            >
              <input
                type="radio"
                name="deliveryOption"
                value={option.name}
                checked={selected}
                onChange={() =>
                  onChange(option.name)
                }
                className="sr-only"
              />

              <div className="delivery-option-top">
                <div
                  className={`section-icon theme-${option.theme}`}
                >
                  <Icon size={23} />
                </div>

                {selected ? (
                  <CircleCheck
                    size={20}
                    className="selected-indicator"
                  />
                ) : (
                  <Circle
                    size={20}
                    className="unselected-indicator"
                  />
                )}
              </div>

              <h3>{option.title}</h3>

              <p>{option.description}</p>

              <div className="delivery-option-meta">
                <strong>{option.duration}</strong>

                <span>
                  {option.multiplier}× tariff
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {error && (
        <p className="field-error">
          {error}
        </p>
      )}

      <p className="booking-small-note">
        Delivery windows shown on the cards
        are general ranges. Your route-specific
        estimate will appear in the price summary.
      </p>
    </section>
  );
}