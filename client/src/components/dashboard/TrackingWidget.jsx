import { useState } from "react";

import {
  Search,
  ArrowRight,
  Clock3,
  Package,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  getRecentTracking,
} from "../../utils/storage";

import toast from "react-hot-toast";

export default function TrackingWidget() {
  const [trackingNumber, setTrackingNumber] =
    useState("");

  const [recent] = useState(
    () => getRecentTracking()
  );

  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    const number = trackingNumber
      .trim()
      .toUpperCase();

    if (number.length < 4) {
      toast.error(
        "Please enter a valid tracking number."
      );

      return;
    }

    navigate(
      `/tracking?number=${encodeURIComponent(number)}`
    );
  }

  return (
    <section className="surface-card tracking-widget">
      <div className="tracking-widget-title">
        <div className="section-icon theme-blue">
          <Package size={22} />
        </div>

        <div>
          <h2>Track a parcel</h2>

          <p>
            Get the latest shipment status.
          </p>
        </div>
      </div>

      <form
        className="tracking-form"
        onSubmit={handleSubmit}
      >
        <div className="tracking-input">
          <Search size={19} />

          <input
            type="text"
            value={trackingNumber}
            onChange={(event) =>
              setTrackingNumber(
                event.target.value
              )
            }
            placeholder="Enter tracking number"
            aria-label="Tracking number"
            maxLength={60}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
        >
          Track parcel
          <ArrowRight size={17} />
        </button>
      </form>

      <div className="tracking-example">
        Try a demo:
        <Link
          to="/tracking?number=PF-DEMO-1004"
        >
          PF-DEMO-1004
        </Link>
      </div>

      {recent.length > 0 && (
        <div className="recent-tracking">
          <div className="recent-tracking-label">
            <Clock3 size={15} />
            Recent searches
          </div>

          <div className="tracking-chips">
            {recent.map((number) => (
              <Link
                key={number}
                to={`/tracking?number=${encodeURIComponent(number)}`}
                className="tracking-chip"
              >
                {number}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}