import {
  BrainCircuit,
  Route,
  Zap,
  ChartNoAxesCombined,
  ChartPie,
  Clock3,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";

const insightModules = [
  {
    icon: Route,
    title: "Frequently used routes",
    description:
      "Identify popular shipping destinations.",
  },

  {
    icon: Zap,
    title: "Delivery preferences",
    description:
      "Analyse preferred shipping services.",
  },

  {
    icon: ChartNoAxesCombined,
    title: "Shipment volume",
    description:
      "Understand recurring booking patterns.",
  },

  {
    icon: ChartPie,
    title: "Delivery status trends",
    description:
      "Identify performance and delay patterns.",
  },

  {
    icon: Clock3,
    title: "Delivery time estimates",
    description:
      "Estimate delivery windows using shipment history.",
  },
];

export default function InsightsPage() {
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="LOGISTICS INTELLIGENCE"
        title="AI Shipping Insights"
        description="Turn shipment data into useful logistics decisions."
      />

      <section className="surface-card foundation-card">
        <div className="foundation-icon theme-purple">
          <BrainCircuit size={37} />
        </div>

        <h2>Intelligent logistics analytics</h2>

        <p>
          Discover meaningful patterns from
          your shipment history.
        </p>

        <div className="three-column-grid">
          {insightModules.map((item) => {
            const Icon = item.icon;

            return (
              <div
                className="foundation-step"
                key={item.title}
              >
                <Icon size={28} />

                <h3>{item.title}</h3>

                <p>{item.description}</p>
              </div>
            );
          })}
        </div>

        <div className="development-note">
          Rule-based insights, route delay
          detection and delivery estimates
          will be implemented in Phase 6.
        </div>
      </section>
    </div>
  );
}