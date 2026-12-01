import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import {
  shippingServices,
} from "../../data/services";

export default function ShippingServices() {
  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            SHIP YOUR WAY
          </p>

          <h2>Shipping services</h2>

          <p>
            Choose a service that fits your timeline.
          </p>
        </div>
      </div>

      <div className="three-column-grid">
        {shippingServices.map((service) => {
          const Icon = service.icon;

          return (
            <article
              className="surface-card service-card"
              key={service.name}
            >
              <div className="service-card-top">
                <div
                  className={`service-icon theme-${service.theme}`}
                >
                  <Icon size={26} />
                </div>

                <span className="service-duration">
                  {service.duration}
                </span>
              </div>

              <h3>{service.name}</h3>

              <p>{service.description}</p>

              <div className="service-card-footer">
                <span>{service.multiplier}</span>

                <Link
                  className="text-link"
                  to={`/booking?service=${encodeURIComponent(
                    service.name
                  )}`}
                >
                  Book now
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}