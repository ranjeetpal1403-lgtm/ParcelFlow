import {
  Package,
  Box,
  Ruler,
  Weight,
  Info,
  FileText,
} from "lucide-react";

import FormField from "./FormField";
import DeliveryOptions from "./DeliveryOptions";

import {
  PARCEL_TYPES,
  PARCEL_SIZES,
} from "../../data/booking";

export default function ParcelStep({
  booking,
  constants,
  errors,
  onParcelChange,
  onParcelFieldsChange,
  onServiceChange,
  onInstructionsChange,
}) {
  const parcel = booking.parcel;

  const parcelTypes =
    constants.PARCEL_TYPES ||
    PARCEL_TYPES;

  const parcelSizes = PARCEL_SIZES.filter(
    (item) =>
      !constants.PARCEL_SIZES ||
      constants.PARCEL_SIZES.includes(
        item.name
      )
  );

  const selectedSize =
    PARCEL_SIZES.find(
      (item) => item.name === parcel.size
    );

  const volumetricWeight =
    (
      Number(parcel.length || 0) *
      Number(parcel.width || 0) *
      Number(parcel.height || 0)
    ) / 5000;

  function fieldError(field) {
    return errors[`parcel.${field}`];
  }

  function applySuggestedDimensions() {
    if (!selectedSize) {
      return;
    }

    onParcelFieldsChange({
      length: String(selectedSize.length),
      width: String(selectedSize.width),
      height: String(selectedSize.height),
    });
  }

  return (
    <div className="booking-step-content">
      <div className="booking-subheading">
        <div>
          <h2>Configure your parcel</h2>

          <p>
            Provide accurate package information
            for a better shipping estimate.
          </p>
        </div>
      </div>

      <section className="surface-card booking-section">
        <div className="booking-section-heading">
          <div className="section-icon theme-blue">
            <Package size={23} />
          </div>

          <div>
            <h2>Parcel information</h2>

            <p className="booking-muted">
              Tell us what you are shipping.
            </p>
          </div>
        </div>

        <div className="booking-form-grid">
          <FormField
            label="Parcel type"
            name="parcel-type"
            type="select"
            options={parcelTypes}
            value={parcel.type}
            onChange={(value) =>
              onParcelChange(
                "type",
                value
              )
            }
            placeholder="Select parcel type"
            error={fieldError("type")}
            required
          />

          <FormField
            label="Actual weight (kg)"
            name="parcel-weight"
            type="number"
            value={parcel.weight}
            onChange={(value) =>
              onParcelChange(
                "weight",
                value
              )
            }
            placeholder="e.g. 2"
            min="0.1"
            max="50"
            step="0.1"
            error={fieldError("weight")}
            hint="Supported weight: 0.1–50 kg"
            required
          />
        </div>

        <div className="parcel-size-heading">
          <h3>Parcel size</h3>

          <p>Select the closest package size.</p>
        </div>

        <div
          className="parcel-size-grid"
          role="radiogroup"
          aria-label="Parcel size"
        >
          {parcelSizes.map((size, index) => (
            <label
              key={size.name}
              className={[
                "parcel-size-card",
                parcel.size === size.name
                  ? "parcel-size-selected"
                  : "",
              ].join(" ")}
            >
              <input
                type="radio"
                name="parcelSize"
                value={size.name}
                checked={parcel.size === size.name}
                onChange={() =>
                  onParcelChange(
                    "size",
                    size.name
                  )
                }
                className="sr-only"
              />

              <Box
                size={24 + index * 4}
                strokeWidth={1.5}
              />

              <strong>{size.name}</strong>

              <span>
                {size.dimensions}
              </span>

              <small>
                {size.description}
              </small>
            </label>
          ))}
        </div>

        {fieldError("size") && (
          <p className="field-error">
            {fieldError("size")}
          </p>
        )}

        <div className="parcel-dimensions">
          <div className="section-heading">
            <div>
              <h3>
                <Ruler size={18} />
                Package dimensions
              </h3>

              <p>
                Optional. Enter all three
                measurements in centimetres.
              </p>
            </div>

            <button
              type="button"
              className="text-link"
              onClick={applySuggestedDimensions}
            >
              Use suggested size
            </button>
          </div>

          <div className="dimension-grid">
            {[
              ["length", "Length (cm)"],
              ["width", "Width (cm)"],
              ["height", "Height (cm)"],
            ].map(([field, label]) => (
              <FormField
                key={field}
                label={label}
                name={`parcel-${field}`}
                type="number"
                value={parcel[field]}
                onChange={(value) =>
                  onParcelChange(
                    field,
                    value
                  )
                }
                placeholder="0"
                min="0"
                max="200"
                step="0.1"
                error={fieldError(field)}
              />
            ))}
          </div>

          <div className="booking-info-strip">
            <Weight size={19} />

            <p>
              {Number.isFinite(volumetricWeight) &&
                volumetricWeight > 0
                ? `Calculated volumetric weight: ${volumetricWeight.toFixed(2)} kg. `
                : ""}

              Shipping charges use the greater
              of actual and volumetric weight.
            </p>
          </div>
        </div>

        <FormField
          label="Parcel description"
          name="parcel-description"
          type="textarea"
          value={parcel.description}
          onChange={(value) =>
            onParcelChange(
              "description",
              value
            )
          }
          placeholder="Briefly describe the parcel contents"
          error={fieldError("description")}
          maxLength={500}
          hint="Optional — maximum 500 characters"
          fullWidth
        />

        {parcel.type === "Fragile" && (
          <div className="booking-warning">
            <Info size={19} />

            <span>
              Fragile parcels incur an additional
              sample handling charge of ₹50.
            </span>
          </div>
        )}
      </section>

      <DeliveryOptions
        value={booking.deliveryOption}
        onChange={onServiceChange}
        supportedOptions={
          constants.DELIVERY_OPTIONS
        }
        error={errors.deliveryOption}
      />

      <section className="surface-card booking-section">
        <div className="booking-section-heading">
          <div className="section-icon theme-purple">
            <FileText size={22} />
          </div>

          <div>
            <h2>Delivery instructions</h2>

            <p className="booking-muted">
              Help the delivery agent complete
              the shipment smoothly.
            </p>
          </div>
        </div>

        <FormField
          label="Special instructions"
          name="delivery-instructions"
          type="textarea"
          value={booking.deliveryInstructions}
          onChange={onInstructionsChange}
          placeholder="e.g. Call before arriving or deliver during office hours"
          maxLength={500}
          error={errors.deliveryInstructions}
          hint={
            `${booking.deliveryInstructions.length}/500 characters`
          }
        />
      </section>
    </div>
  );
}