import {
  BrainCircuit,
  Sparkles,
  Database,
  ChartNoAxesCombined,
} from "lucide-react";

export default function InsightsHero() {
  return (
    <section className="insights-hero">
      <div className="insights-hero-content">
        <div className="insights-hero-label">
          <Sparkles size={15} />

          LOGISTICS INTELLIGENCE
        </div>

        <h2>
          Smarter insights.
          <br />
          Better delivery decisions.
        </h2>

        <p>
          Understand shipping behaviour,
          identify delivery patterns and
          discover operational improvement
          opportunities using your shipment
          history.
        </p>

        <div className="insights-hero-meta">
          <span>
            <Database size={15} />
            MongoDB-backed analytics
          </span>

          <span>
            <ChartNoAxesCombined size={15} />
            Explainable intelligence
          </span>
        </div>
      </div>

      <div
        className="insights-hero-art"
        aria-hidden="true"
      >
        <div className="insights-orbit orbit-one" />
        <div className="insights-orbit orbit-two" />

        <div className="insights-brain">
          <BrainCircuit
            size={90}
            strokeWidth={1.25}
          />
        </div>

        <span className="insights-orbit-dot dot-one" />
        <span className="insights-orbit-dot dot-two" />
        <span className="insights-orbit-dot dot-three" />
      </div>
    </section>
  );
}