import {
  useEffect,
  useState,
} from "react";

import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

import {
  readStorage,
  writeStorage,
} from "../../utils/storage";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(
    () => readStorage(
      "sidebar-collapsed",
      false
    ) === true
  );

  const [mobileOpen, setMobileOpen] =
    useState(false);

  useEffect(() => {
    writeStorage(
      "sidebar-collapsed",
      collapsed
    );
  }, [collapsed]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [mobileOpen]);

  return (
    <div
      className={`app-shell ${
        collapsed ? "app-shell-collapsed" : ""
      }`}
    >
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() =>
          setCollapsed((value) => !value)
        }
        onCloseMobile={() =>
          setMobileOpen(false)
        }
      />

      <div className="main-shell">
        <Header
          onOpenMobile={() =>
            setMobileOpen(true)
          }
        />

        <main
          className="main-content"
          id="main-content"
        >
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>
            © {new Date().getFullYear()} ParcelFlow
          </span>

          <span>
            Intelligent logistics • Academic demo
          </span>
        </footer>
      </div>
    </div>
  );
}