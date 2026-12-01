import { ArrowRight } from "lucide-react";

import {
  serviceAreas,
} from "../../data/services";

export default function ServiceAreas() {
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            DELIVERY NETWORK
          </p>

          <h2>Service areas</h2>

          <p>
            Explore our simulated shipping coverage.
          </p>
        </div>
      </div>

      <div className="three-column-grid">
        {serviceAreas.map((area) => {
          const Icon = area.icon;

          return (
            <article
              className="surface-card area-card"
              key={area.name}
            >
              <div
                className={`service-icon theme-${area.theme}`}
              >
                <Icon size={25} />
              </div>

              <h3>{area.name}</h3>

              <p>{area.description}</p>

              <div className="area-route">
                <ArrowRight size={17} />
                {area.examples}
              </div>

              <span className="area-duration">
                Estimated: {area.duration}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}