import { NavLink } from "react-router-dom";

import {
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ArrowUpRight,
  ShieldCheck,
  Plus,
} from "lucide-react";

import Logo from "../common/Logo";
import { navigation } from "../../data/navigation";

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <button
          className="mobile-overlay"
          onClick={onCloseMobile}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={[
          "sidebar",
          collapsed ? "sidebar-collapsed" : "",
          mobileOpen ? "sidebar-mobile-open" : "",
        ].join(" ")}
      >
        <div className="sidebar-top">
          <Logo
            compact={collapsed && !mobileOpen}
            light
          />

          <button
            className="sidebar-close"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="workspace-label">
          WORKSPACE
        </div>

        <nav
          className="sidebar-nav"
          aria-label="Main navigation"
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onCloseMobile}
                title={item.label}
                aria-label={item.label}
                className={({ isActive }) =>
                  `nav-link ${
                    isActive ? "nav-link-active" : ""
                  }`
                }
              >
                <Icon size={21} strokeWidth={1.8} />

                <span className="nav-label">
                  {item.shortLabel}
                </span>

                {item.path === "/insights" && (
                  <span className="nav-ai-label">
                    AI
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-quick">
          <NavLink
            to="/booking"
            onClick={onCloseMobile}
            className="sidebar-booking"
            title="New shipment"
            aria-label="New shipment"
          >
            <Plus size={19} />

            <span>New shipment</span>
          </NavLink>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-info">
            <ShieldCheck
              size={22}
              className="sidebar-info-icon"
            />

            <h4>Demo workspace</h4>

            <p>
              Intelligent shipping management
              for academic demonstration.
            </p>

            <NavLink
              to="/insights"
              onClick={onCloseMobile}
            >
              Explore insights
              <ArrowUpRight size={14} />
            </NavLink>
          </div>

          <button
            type="button"
            className="collapse-button"
            onClick={onToggleCollapse}
            aria-label={
              collapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
          >
            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}

            <span>Collapse sidebar</span>
          </button>

          <div className="sidebar-version">
            ParcelFlow • v1.0
          </div>
        </div>
      </aside>
    </>
  );
}