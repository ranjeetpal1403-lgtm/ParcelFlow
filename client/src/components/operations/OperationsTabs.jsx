import {
  Package,
  ContactRound,
  TriangleAlert,
} from "lucide-react";

import {
  OPERATIONS_TABS,
} from "../../data/operations";

const ICONS = {
  shipments: Package,
  addresses: ContactRound,
  exceptions: TriangleAlert,
};

export default function OperationsTabs({
  activeTab,
  onChange,
  exceptionCount,
}) {
  return (
    <nav
      className="operations-tabs"
      aria-label="Operations sections"
    >
      {OPERATIONS_TABS.map((tab) => {
        const Icon = ICONS[tab.id];

        const active =
          activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            className={
              `operations-tab ${
                active
                  ? "operations-tab-active"
                  : ""
              }`
            }
            aria-pressed={active}
            onClick={() =>
              onChange(tab.id)
            }
          >
            <Icon size={18} />

            <span>{tab.label}</span>

            {tab.id === "exceptions" &&
              exceptionCount > 0 && (
                <span className="operations-tab-count">
                  {exceptionCount}
                </span>
              )}
          </button>
        );
      })}
    </nav>
  );
}