import {
  useRef,
  useState,
} from "react";

import {
  MapPin,
  Save,
  X,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import FormField from "../booking/FormField";

import {
  INDIAN_STATES,
} from "../../data/booking";

import {
  ADDRESS_TYPES,
} from "../../data/operations";

import {
  normalizeAddress,
  validateAddress,
  createAddressPayload,
} from "../../utils/operationsUtils";

import {
  getApiError,
} from "../../services/api";

export default function AddressEditor({
  address,
  onSave,
  onCancel,
}) {
  const editing = Boolean(
    address?._id
  );

  const [form, setForm] =
    useState(
      () => normalizeAddress(address)
    );

  const [errors, setErrors] =
    useState({});

  const [saving, setSaving] =
    useState(false);

  const [uncertain, setUncertain] =
    useState(false);

  const lock = useRef(false);

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };

      delete next[field];

      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      lock.current ||
      uncertain
    ) {
      return;
    }

    const validation =
      validateAddress(form);

    setErrors(validation);

    if (Object.keys(validation).length) {
      toast.error(
        "Please correct the highlighted fields."
      );

      return;
    }

    lock.current = true;
    setSaving(true);

    try {
      await onSave(
        createAddressPayload(form)
      );

      toast.success(
        editing
          ? "Address updated successfully."
          : "Address saved successfully."
      );
    } catch (error) {
      const ambiguous =
        !error.response ||
        error.response.status >= 500;

      if (ambiguous && !editing) {
        setUncertain(true);
      }

      setErrors({
        submit:
          ambiguous && !editing
            ? "Address creation could not be confirmed. Close this form and refresh the address book before trying again."
            : getApiError(error),
      });
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  return (
    <section className="surface-card address-editor">
      <div className="section-heading">
        <div className="booking-section-heading">
          <div className="section-icon theme-blue">
            <MapPin size={23} />
          </div>

          <div>
            <h2>
              {editing
                ? "Edit saved address"
                : "Add new address"}
            </h2>

            <p className="booking-muted">
              Save contact information for
              future bookings.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={onCancel}
          disabled={saving}
          aria-label="Close address editor"
        >
          <X size={21} />
        </button>
      </div>

      <form
        className="operation-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <fieldset
          className="operation-form-fields"
          disabled={saving || uncertain}
        >
          <div className="booking-form-grid">
            <FormField
              label="Address label"
              name="address-label"
              value={form.label}
              onChange={(value) =>
                update("label", value)
              }
              placeholder="e.g. Home or Jaipur Office"
              error={errors.label}
              maxLength={50}
              required
            />

            <FormField
              label="Address type"
              name="address-type"
              type="select"
              options={ADDRESS_TYPES}
              value={form.type}
              onChange={(value) =>
                update("type", value)
              }
              error={errors.type}
              required
            />

            <FormField
              label="Full name"
              name="address-name"
              value={form.name}
              onChange={(value) =>
                update("name", value)
              }
              error={errors.name}
              maxLength={100}
              required
              fullWidth
            />

            <FormField
              label="Mobile number"
              name="address-phone"
              type="tel"
              inputMode="numeric"
              value={form.phone}
              onChange={(value) =>
                update(
                  "phone",
                  value.replace(/\D/g, "").slice(0, 10)
                )
              }
              error={errors.phone}
              maxLength={10}
              required
            />

            <FormField
              label="Email address"
              name="address-email"
              type="email"
              value={form.email}
              onChange={(value) =>
                update("email", value)
              }
              error={errors.email}
              maxLength={254}
            />

            <FormField
              label="Complete address"
              name="address-street"
              type="textarea"
              value={form.address}
              onChange={(value) =>
                update("address", value)
              }
              error={errors.address}
              maxLength={300}
              required
              fullWidth
            />

            <FormField
              label="City"
              name="address-city"
              value={form.city}
              onChange={(value) =>
                update("city", value)
              }
              error={errors.city}
              maxLength={80}
              required
            />

            <FormField
              label="PIN code"
              name="address-pincode"
              value={form.pincode}
              inputMode="numeric"
              onChange={(value) =>
                update(
                  "pincode",
                  value.replace(/\D/g, "").slice(0, 6)
                )
              }
              error={errors.pincode}
              maxLength={6}
              required
            />

            <FormField
              label="State / Union territory"
              name="address-state"
              type="select"
              options={INDIAN_STATES}
              value={form.state}
              onChange={(value) =>
                update("state", value)
              }
              error={errors.state}
              fullWidth
              required
            />

            <FormField
              label="Delivery instructions"
              name="address-instructions"
              type="textarea"
              value={form.instructions}
              onChange={(value) =>
                update("instructions", value)
              }
              error={errors.instructions}
              maxLength={500}
              fullWidth
            />
          </div>

          <label className="address-default-control">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) =>
                update(
                  "isDefault",
                  event.target.checked
                )
              }
            />

            <span>
              Set as default saved address
            </span>
          </label>
        </fieldset>

        {errors.submit && (
          <div
            className="booking-submit-error"
            role="alert"
          >
            {errors.submit}
          </div>
        )}

        <div className="address-editor-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || uncertain}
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
              : editing
                ? "Save changes"
                : "Save address"}
          </button>
        </div>
      </form>
    </section>
  );
}