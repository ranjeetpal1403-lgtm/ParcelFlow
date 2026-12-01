import { Link } from "react-router-dom";

export default function Logo({
  compact = false,
  light = false,
}) {
  return (
    <Link
      to="/"
      className={`brand ${light ? "brand-light" : ""}`}
      aria-label="ParcelFlow home"
    >
      <img
        src="/parcelflow.svg"
        alt=""
        className="brand-icon"
      />

      {!compact && (
        <div className="brand-text">
          <span className="brand-name">
            Parcel<span>Flow</span>
          </span>

          <span className="brand-caption">
            LOGISTICS WORKSPACE
          </span>
        </div>
      )}
    </Link>
  );
}