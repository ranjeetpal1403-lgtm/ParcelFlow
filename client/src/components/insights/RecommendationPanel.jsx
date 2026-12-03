import {
  BrainCircuit,
  TriangleAlert,
  CircleCheck,
  Lightbulb,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";

const RECOMMENDATION_ICONS = {
  warning: TriangleAlert,
  success: CircleCheck,
  info: Lightbulb,
};

export default function RecommendationPanel({
  recommendations = [],
}) {
  return (
    <section className="surface-card recommendations-panel">
      <div className="recommendations-heading">
        <div className="section-icon theme-purple">
          <BrainCircuit size={25} />
        </div>

        <div>
          <p className="eyebrow">
            EXPLAINABLE INTELLIGENCE
          </p>

          <h2>Intelligent recommendations</h2>

          <p>
            Rule-based findings derived from
            your selected shipment history.
          </p>
        </div>

        <div className="recommendations-count">
          <Sparkles size={15} />

          {recommendations.length} findings
        </div>
      </div>

      <div className="recommendations-grid">
        {recommendations.map((item) => {
          const Icon =
            RECOMMENDATION_ICONS[
              item.severity
            ] || Lightbulb;

          return (
            <article
              className={
                `recommendation-card recommendation-${item.severity}`
              }
              key={item.id}
            >
              <div className="recommendation-top">
                <div className="recommendation-icon">
                  <Icon size={22} />
                </div>

                <span>
                  {item.category}
                </span>
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <div className="recommendation-evidence">
                <span>Supporting evidence</span>

                <strong>
                  {item.evidence}
                </strong>
              </div>

              <div className="recommendation-action">
                <strong>
                  Recommended action
                </strong>

                <p>
                  {item.recommendation}
                </p>
              </div>

              {item.id === "overdue-shipments" && (
                <Link
                  className="text-link"
                  to="/operations?tab=exceptions"
                >
                  Review delivery exceptions
                  <ArrowRight size={16} />
                </Link>
              )}
            </article>
          );
        })}
      </div>

      {!recommendations.length && (
        <div className="insight-empty">
          No recommendations available.
        </div>
      )}

      <p className="insights-small-note">
        Recommendations are generated
        from predefined analytical rules.
        They support demonstration and
        operational review, not guaranteed
        predictions.
      </p>
    </section>
  );
}