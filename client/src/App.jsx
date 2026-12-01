import {
  Routes,
  Route,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import AppLayout from "./components/layout/AppLayout";

import DashboardPage from "./pages/DashboardPage";
import BookingPage from "./pages/BookingPage";
import TrackingPage from "./pages/TrackingPage";
import OperationsPage from "./pages/OperationsPage";
import InsightsPage from "./pages/InsightsPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AppLayout />}>
          <Route
            index
            element={<DashboardPage />}
          />

          <Route
            path="booking"
            element={<BookingPage />}
          />

          <Route
            path="tracking"
            element={<TrackingPage />}
          />

          <Route
            path="operations"
            element={<OperationsPage />}
          />

          <Route
            path="insights"
            element={<InsightsPage />}
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />
        </Route>
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,

          style: {
            borderRadius: "12px",
            background: "#101d32",
            color: "#ffffff",
            fontSize: "14px",
          },

          success: {
            iconTheme: {
              primary: "#10b981",
              secondary: "#ffffff",
            },
          },

          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
          },
        }}
      />
    </>
  );
}