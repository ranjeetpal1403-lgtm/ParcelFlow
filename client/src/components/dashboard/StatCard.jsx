export default function StatCard({
  label,
  value,
  icon: Icon,
  theme = "blue",
  description,
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">
          {label}
        </span>

        <div
          className={`stat-icon theme-${theme}`}
        >
          <Icon size={22} strokeWidth={1.8} />
        </div>
      </div>

      <div className="stat-value">
        {value}
      </div>

      <div className="stat-description">
        {description}
      </div>
    </article>
  );
}