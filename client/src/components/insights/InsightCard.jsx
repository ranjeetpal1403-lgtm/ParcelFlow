import { ChartNoAxesCombined } from "lucide-react";

export default function InsightCard({
  title,
  description,
  icon: Icon = ChartNoAxesCombined,
  theme = "blue",
  children,
  className = "",
}) {
  return (
    <section
      className={
        `surface-card insight-card ${className}`
      }
    >
      <div className="insight-card-heading">
        <div>
          <h2>{title}</h2>

          <p>{description}</p>
        </div>

        <div
          className={`section-icon theme-${theme}`}
        >
          <Icon size={22} />
        </div>
      </div>

      {children}
    </section>
  );
}