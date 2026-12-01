import {
  ArrowRightLeft,
  ShieldCheck,
} from "lucide-react";

import AddressForm from "./AddressForm";

export default function AddressStep({
  booking,
  errors,
  addresses,
  loadingAddresses,
  onChange,
  onSelectAddress,
}) {
  return (
    <div className="booking-step-content">
      <div className="booking-subheading">
        <div>
          <h2>Pickup & delivery addresses</h2>

          <p>
            Tell us where your parcel starts
            and where it needs to go.
          </p>
        </div>

        <span className="booking-country-label">
          India
        </span>
      </div>

      <div className="booking-address-grid">
        <AddressForm
          section="sender"
          contact={booking.sender}
          errors={errors}
          addresses={addresses}
          loadingAddresses={loadingAddresses}
          onChange={onChange}
          onSelectAddress={onSelectAddress}
        />

        <AddressForm
          section="receiver"
          contact={booking.receiver}
          errors={errors}
          addresses={addresses}
          loadingAddresses={loadingAddresses}
          onChange={onChange}
          onSelectAddress={onSelectAddress}
        />
      </div>

      {booking.sender.city.trim() &&
        booking.receiver.city.trim() && (
          <div className="booking-route-preview">
            <div>
              <span>Pickup city</span>
              <strong>
                {booking.sender.city}
              </strong>
            </div>

            <ArrowRightLeft size={24} />

            <div>
              <span>Delivery city</span>
              <strong>
                {booking.receiver.city}
              </strong>
            </div>
          </div>
        )}

      <div className="booking-info-strip">
        <ShieldCheck size={20} />

        <p>
          Address information is used to create
          your shipment record. Use fictional
          customer information for this academic
          demonstration.
        </p>
      </div>
    </div>
  );
}