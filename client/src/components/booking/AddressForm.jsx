import {
  MapPin,
  ContactRound,
} from "lucide-react";

import FormField from "./FormField";

import {
  INDIAN_STATES,
} from "../../data/booking";

export default function AddressForm({
  section,
  contact,
  errors,
  addresses = [],
  loadingAddresses = false,
  onChange,
  onSelectAddress,
}) {
  const isSender = section === "sender";

  function fieldError(field) {
    return errors[`${section}.${field}`];
  }

  function handleSavedAddress(event) {
    const selectedId =
      event.target.value;

    const address = addresses.find(
      (item) => item._id === selectedId
    );

    if (address) {
      onSelectAddress(
        section,
        address
      );
    }

    event.target.value = "";
  }

  return (
    <section className="surface-card address-form">
      <div className="booking-section-heading">
        <div
          className={`section-icon ${
            isSender
              ? "theme-blue"
              : "theme-green"
          }`}
        >
          <MapPin size={23} />
        </div>

        <div>
          <p className="eyebrow">
            {isSender ? "ORIGIN" : "DESTINATION"}
          </p>

          <h2>
            {isSender
              ? "Sender details"
              : "Receiver details"}
          </h2>

          <p className="booking-muted">
            {isSender
              ? "Where should we collect the parcel?"
              : "Where should we deliver the parcel?"}
          </p>
        </div>
      </div>

      <div className="saved-address-control">
        <ContactRound size={19} />

        <select
          defaultValue=""
          onChange={handleSavedAddress}
          aria-label={
            isSender
              ? "Select saved sender address"
              : "Select saved receiver address"
          }
          disabled={
            loadingAddresses ||
            addresses.length === 0
          }
        >
          <option value="">
            {loadingAddresses
              ? "Loading saved addresses..."
              : addresses.length
                ? "Choose a saved address"
                : "No saved addresses available"}
          </option>

          {addresses.map((address) => (
            <option
              key={address._id}
              value={address._id}
            >
              {address.label} — {address.city}
              {address.isDefault
                ? " (Default)"
                : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="booking-form-grid">
        <FormField
          label="Full name"
          name={`${section}-name`}
          value={contact.name}
          onChange={(value) =>
            onChange(
              section,
              "name",
              value
            )
          }
          placeholder="Enter full name"
          error={fieldError("name")}
          required
          fullWidth
          maxLength={100}
        />

        <FormField
          label="Mobile number"
          name={`${section}-phone`}
          type="tel"
          value={contact.phone}
          onChange={(value) =>
            onChange(
              section,
              "phone",
              value.replace(/\D/g, "").slice(0, 10)
            )
          }
          placeholder="10-digit mobile number"
          error={fieldError("phone")}
          inputMode="numeric"
          maxLength={10}
          required
        />

        <FormField
          label="Email address"
          name={`${section}-email`}
          type="email"
          value={contact.email}
          onChange={(value) =>
            onChange(
              section,
              "email",
              value
            )
          }
          placeholder="name@example.com"
          error={fieldError("email")}
          maxLength={254}
        />

        <FormField
          label="Complete address"
          name={`${section}-address`}
          type="textarea"
          value={contact.address}
          onChange={(value) =>
            onChange(
              section,
              "address",
              value
            )
          }
          placeholder="House number, street and locality"
          error={fieldError("address")}
          maxLength={300}
          required
          fullWidth
        />

        <FormField
          label="City"
          name={`${section}-city`}
          value={contact.city}
          onChange={(value) =>
            onChange(
              section,
              "city",
              value
            )
          }
          placeholder="Enter city"
          error={fieldError("city")}
          required
          maxLength={80}
        />

        <FormField
          label="PIN code"
          name={`${section}-pincode`}
          value={contact.pincode}
          onChange={(value) =>
            onChange(
              section,
              "pincode",
              value.replace(/\D/g, "").slice(0, 6)
            )
          }
          placeholder="6-digit PIN code"
          error={fieldError("pincode")}
          inputMode="numeric"
          required
          maxLength={6}
        />

        <FormField
          label="State / Union territory"
          name={`${section}-state`}
          type="select"
          value={contact.state}
          options={INDIAN_STATES}
          onChange={(value) =>
            onChange(
              section,
              "state",
              value
            )
          }
          placeholder="Select state"
          error={fieldError("state")}
          required
          fullWidth
        />
      </div>
    </section>
  );
}