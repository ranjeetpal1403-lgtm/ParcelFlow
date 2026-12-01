import {
  Truck,
  ListFilter,
  ContactRound,
  TriangleAlert,
} from "lucide-react";

import { useSearchParams } from "react-router-dom";

import PageHeader from "../components/common/PageHeader";

export default function OperationsPage() {
  const [params] = useSearchParams();

  const filter = params.get("status") || "All";

  const modules = [
    {
      icon: ListFilter,
      title: "Shipment management",
      description:
        "Search, filter and update parcel records.",
    },
    {
      icon: ContactRound,
      title: "Address book",
      description:
        "Save and reuse customer delivery addresses.",
    },
    {
      icon: TriangleAlert,
      title: "Delivery exceptions",
      description:
        "Monitor delays and revise delivery instructions.",
    },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="OPERATIONS WORKSPACE"
        title="Delivery Operations"
        description="Manage shipments and keep deliveries on track."
      />

      <section className="surface-card foundation-card">
        <div className="foundation-icon theme-purple">
          <Truck size={36} />
        </div>

        <h2>Manage your delivery network</h2>

        <p>
          Selected shipment filter:
          {" "}
          <strong>{filter}</strong>
        </p>

        <div className="three-column-grid">
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <div
                className="foundation-step"
                key={module.title}
              >
                <Icon size={28} />

                <h3>{module.title}</h3>

                <p>{module.description}</p>
              </div>
            );
          })}
        </div>

        <div className="development-note">
          Complete delivery operations and
          address management will be implemented
          in Phase 5.
        </div>
      </section>
    </div>
  );
}