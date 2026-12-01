import {
  PackagePlus,
  ArrowLeft,
  MapPin,
  Calculator,
  PackageCheck,
} from "lucide-react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import PageHeader from "../components/common/PageHeader";

export default function BookingPage() {
  const [searchParams] = useSearchParams();

  const selectedService =
    searchParams.get("service") || "Standard";

  const steps = [
    {
      icon: MapPin,
      title: "Sender and receiver",
      description:
        "Enter pickup and delivery addresses.",
    },
    {
      icon: Calculator,
      title: "Parcel and pricing",
      description:
        "Enter parcel details and calculate the charge.",
    },
    {
      icon: PackageCheck,
      title: "Review and confirm",
      description:
        "Create your shipment and tracking number.",
    },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="NEW SHIPMENT"
        title="Shipment Booking"
        description="Create and manage your next parcel delivery."
      />

      <section className="surface-card foundation-card">
        <div className="foundation-icon theme-blue">
          <PackagePlus size={36} />
        </div>

        <h2>Book your next shipment</h2>

        <p>
          Selected shipping service:
          {" "}
          <strong>{selectedService}</strong>
        </p>

        <div className="three-column-grid">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                className="foundation-step"
                key={step.title}
              >
                <Icon size={27} />

                <h3>{step.title}</h3>

                <p>{step.description}</p>
              </div>
            );
          })}
        </div>

        <div className="development-note">
          The complete shipment booking form
          will be implemented in Phase 3.
        </div>

        <Link
          to="/"
          className="btn btn-secondary"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>
      </section>
    </div>
  );
}