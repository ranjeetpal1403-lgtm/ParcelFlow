import {
  PackageSearch,
  ArrowUpRight,
  MapPin,
} from "lucide-react";

import StatusBadge from "../common/StatusBadge";

import {
  DEMO_TRACKING_NUMBERS,
} from "../../data/tracking";

export default function TrackingWelcome({
  onTrack,
}) {
  return (
    <section className="surface-card tracking-welcome">
      <div className="tracking-welcome-hero">
        <div className="tracking-welcome-icon">
          <PackageSearch size={44} />
        </div>

        <h2>Follow every delivery milestone</h2>

        <p>
          Search using your tracking number
          to view shipment progress,
          delivery estimates and recorded
          tracking activity.
        </p>
      </div>

      <div className="section-heading">
        <div>
          <h2>Explore demo shipments</h2>

          <p>
            Try different delivery scenarios
            using the sample shipments.
          </p>
        </div>
      </div>

      <div className="demo-tracking-grid">
        {DEMO_TRACKING_NUMBERS.map(
          (item) => (
            <button
              type="button"
              className="demo-tracking-card"
              key={item.number}
              onClick={() =>
                onTrack(item.number)
              }
            >
              <div className="demo-tracking-top">
                <StatusBadge
                  status={item.status}
                />

                <ArrowUpRight size={18} />
              </div>

              <strong>
                {item.number}
              </strong>

              <div className="demo-tracking-route">
                <MapPin size={15} />
                {item.route}
              </div>
            </button>
          )
        )}
      </div>

      <p className="tracking-small-note">
        Demo cards show the initial seeded
        scenarios. Their current status may
        change as you update shipments.
      </p>
    </section>
  );
}