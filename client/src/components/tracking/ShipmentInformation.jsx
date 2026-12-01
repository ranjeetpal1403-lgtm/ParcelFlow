import {
  Package,
  Box,
  Truck,
  Globe,
  CalendarDays,
  Hash,
} from "lucide-react";

import {
  formatDate,
} from "../../utils/formatters";

export default function ShipmentInformation({
  shipment,
}) {
  const details = [
    {
      label: "Parcel type",
      value:
        shipment.parcel?.type ||
        "Not available",
      icon: Package,
    },
    {
      label: "Parcel size",
      value:
        shipment.parcel?.size ||
        "Not available",
      icon: Box,
    },
    {
      label: "Shipping service",
      value:
        shipment.deliveryOption ||
        "Not available",
      icon: Truck,
    },
    {
      label: "Shipping zone",
      value:
        shipment.shippingZone ||
        "Not available",
      icon: Globe,
    },
    {
      label: "Booked on",
      value: formatDate(
        shipment.createdAt
      ),
      icon: CalendarDays,
    },
    {
      label: "Tracking reference",
      value:
        shipment.trackingNumber ||
        "Not available",
      icon: Hash,
    },
  ];

  return (
    <section className="surface-card shipment-information-card">
      <div className="section-heading">
        <div>
          <h2>Shipment information</h2>

          <p>Parcel and service details</p>
        </div>
      </div>

      <div className="shipment-information-list">
        {details.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className="shipment-information-row"
              key={item.label}
            >
              <div className="shipment-detail-icon">
                <Icon size={19} />
              </div>

              <div>
                <span>{item.label}</span>

                <strong>
                  {item.value}
                </strong>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}