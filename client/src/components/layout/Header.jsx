import {
  Menu,
  Search,
  CalendarDays,
  Circle,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useEffect,
  useState,
} from "react";

import { navigation } from "../../data/navigation";
import { dashboardService } from "../../services/dashboardService";

export default function Header({ onOpenMobile }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [health, setHealth] = useState("checking");

  const currentPage = navigation.find(
    (item) => item.path === location.pathname
  );

  useEffect(() => {
    const controller = new AbortController();

    const checkHealth = async () => {
      try {
        const result =
          await dashboardService.getHealth(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setHealth(
            result.success ? "online" : "offline"
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setHealth("offline");
        }
      }
    };

    checkHealth();

    const timer = setInterval(
      checkHealth,
      30000
    );

    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, []);

  function handleSearch(event) {
    event.preventDefault();

    const number = query.trim();

    if (!number) {
      return;
    }

    navigate(
      `/tracking?number=${encodeURIComponent(
        number.toUpperCase()
      )}`
    );

    setQuery("");
  }

  const today = new Date().toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          className="icon-button mobile-menu-button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
        >
          <Menu size={23} />
        </button>

        <div className="header-breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-divider">/</span>

          <strong>
            {currentPage?.shortLabel || "ParcelFlow"}
          </strong>
        </div>
      </div>

      <div className="header-right">
        <form
          className="header-search"
          onSubmit={handleSearch}
        >
          <Search size={18} />

          <input
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
            placeholder="Find tracking number..."
            aria-label="Search tracking number"
            maxLength={60}
          />
        </form>

        <div className="header-date">
          <CalendarDays size={17} />
          {today}
        </div>

        <div
          className={`server-indicator server-${health}`}
          title={`Server status: ${health}`}
        >
          <Circle size={9} fill="currentColor" />

          <span>
            {health === "online"
              ? "Connected"
              : health === "offline"
                ? "Offline"
                : "Checking"}
          </span>
        </div>

        <div
          className="profile-avatar"
          title="Demo operator workspace"
          aria-label="Demo operator workspace"
        >
          PF
        </div>
      </div>
    </header>
  );
}