import {
  Info,
  Database,
  BrainCircuit,
  Clock3,
  ShieldCheck,
} from "lucide-react";

export default function MethodologyPanel({
  methodology,
}) {
  const details = [
    {
      icon: Database,

      title: "Data source",

      text:
        methodology?.dataSource ||
        "MongoDB shipment records",
    },
    {
      icon: BrainCircuit,

      title: "Intelligence approach",

      text:
        methodology?.type ||
        "Rule-based statistical intelligence",
    },
    {
      icon: Clock3,

      title: "Date and delivery analysis",

      text:
        "Booking dates use Asia/Kolkata. On-time performance compares actual delivery against the original estimate.",
    },
    {
      icon: ShieldCheck,

      title: "Data minimisation",

      text:
        "Analytics uses operational fields such as cities, service types, dates and shipment statuses without requiring customer contact information.",
    },
  ];

  return (
    <section className="surface-card methodology-panel">
      <details>
        <summary>
          <Info size={21} />

          <div>
            <strong>
              How ParcelFlow intelligence works
            </strong>

            <span>
              Methodology, calculations and limitations
            </span>
          </div>
        </summary>

        <div className="methodology-grid">
          {details.map((item) => {
            const Icon = item.icon;

            return (
              <article
                className="methodology-item"
                key={item.title}
              >
                <Icon size={21} />

                <h3>{item.title}</h3>

                <p>{item.text}</p>
              </article>
            );
          })}
        </div>

        <div className="methodology-limitations">
          <h3>Important limitations</h3>

          <p>
            The intelligence module analyses
            historical and simulated logistics
            records. It does not use a trained
            machine-learning model, real-time
            traffic information or live GPS.
            Small datasets may produce
            unstable patterns.
          </p>

          <p>
            Date range filters select shipments
            according to their booking dates.
            Historical status charts represent
            recorded events for that selected
            shipment cohort.
          </p>
        </div>
      </details>
    </section>
  );
}