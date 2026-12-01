import { Link } from "react-router-dom";

import {
  Package,
  Truck,
  CircleCheck,
  TriangleAlert,
  RefreshCw,
  Plus,
  ArrowRight,
  Route,
  Wallet,
  ContactRound,
  Clock3,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";

import StatCard from "../components/dashboard/StatCard";
import TrackingWidget from "../components/dashboard/TrackingWidget";
import ShipmentActivity from "../components/dashboard/ShipmentActivity";
import StatusChart from "../components/dashboard/StatusChart";
import ShippingServices from "../components/dashboard/ShippingServices";
import ServiceAreas from "../components/dashboard/ServiceAreas";
import RecentShipments from "../components/dashboard/RecentShipments";

import useDashboard from "../hooks/useDashboard";

import {
  formatCurrency,
  formatNumber,
  formatDateTime,
} from "../utils/formatters";

export default function DashboardPage() {
  const {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
  } = useDashboard();

  const stats = data?.stats || {};

  return (
    <div className="dashboard-page page-stack">
      <PageHeader
        eyebrow="LOGISTICS OVERVIEW"
        title="Courier Dashboard"
        description="Manage shipments, monitor deliveries and keep your logistics moving."
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshCw
                size={17}
                className={
                  loading ? "rotate-animation" : ""
                }
              />

              Refresh
            </button>

            <Link
              to="/booking"
              className="btn btn-primary"
            >
              <Plus size={19} />
              New shipment
            </Link>
          </>
        }
      />

      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-label">
            <Route size={15} />
            PARCELFLOW WORKSPACE
          </div>

          <h2>
            Deliver smarter.
            <br />
            <span>Track with confidence.</span>
          </h2>

          <p>
            From booking to doorstep delivery,
            manage every parcel through one
            connected logistics workspace.
          </p>

          <Link
            to="/booking"
            className="btn hero-button"
          >
            Create a shipment
            <ArrowRight size={18} />
          </Link>
        </div>

        <div
          className="hero-art"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 430 270"
            fill="none"
          >
            <circle
              cx="230"
              cy="130"
              r="105"
              stroke="white"
              strokeOpacity=".10"
            />

            <circle
              cx="230"
              cy="130"
              r="130"
              stroke="white"
              strokeOpacity=".07"
            />

            <path
              d="M35 196 C95 90 170 240 260 120 S370 70 405 28"
              stroke="#93c5fd"
              strokeWidth="2"
              strokeDasharray="7 9"
              strokeOpacity=".6"
            />

            <g transform="translate(130 50)">
              <path
                d="M0 50 94 0 188 50 94 104Z"
                fill="#93c5fd"
              />

              <path
                d="M0 50 94 104 94 206 0 152Z"
                fill="#2563eb"
              />

              <path
                d="M94 104 188 50 188 152 94 206Z"
                fill="#1d4ed8"
              />

              <path
                d="M37 30 132 84 150 74 55 20Z"
                fill="#dbeafe"
              />

              <path
                d="M132 84 150 74 150 110 132 120Z"
                fill="#bfdbfe"
              />

              <path
                d="M24 105 61 126"
                stroke="#bfdbfe"
                strokeWidth="5"
                strokeLinecap="round"
              />

              <path
                d="M24 118 47 131"
                stroke="#bfdbfe"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>

            <g transform="translate(300 28)">
              <rect
                width="64"
                height="64"
                rx="18"
                fill="#fff"
              />

              <path
                d="m19 32 10 10 18-20"
                stroke="#10b981"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            <g transform="translate(45 149)">
              <rect
                width="55"
                height="55"
                rx="16"
                fill="#60a5fa"
              />

              <path
                d="M16 26h22m-9-9 9 9-9 9"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </div>
      </section>

      <TrackingWidget />

      {loading && !data && (
        <div className="surface-card">
          <LoadingState message="Loading shipment statistics..." />
        </div>
      )}

      {error && (
        <div className="surface-card">
          <ErrorState
            message={error}
            onRetry={refresh}
          />
        </div>
      )}

      {data && (
        <>
          <div className="section-heading">
            <div>
              <h2>Shipment overview</h2>

              <p>
                Current performance across
                your logistics workspace.
              </p>
            </div>

            {lastUpdated && (
              <span className="last-updated">
                <Clock3 size={15} />

                Updated {formatDateTime(lastUpdated)}
              </span>
            )}
          </div>

          <div className="stats-grid">
            <StatCard
              label="Total shipments"
              value={formatNumber(
                stats.totalShipments
              )}
              icon={Package}
              theme="blue"
              description="All registered parcels"
            />

            <StatCard
              label="Active shipments"
              value={formatNumber(stats.active)}
              icon={Truck}
              theme="purple"
              description="Currently being processed"
            />

            <StatCard
              label="Delivered"
              value={formatNumber(stats.delivered)}
              icon={CircleCheck}
              theme="green"
              description={`${stats.deliveryRate ?? 0}% completion rate`}
            />

            <StatCard
              label="Delayed"
              value={formatNumber(stats.delayed)}
              icon={TriangleAlert}
              theme="amber"
              description="Current delivery exceptions"
            />
          </div>

          <div className="summary-strip">
            <div className="summary-item">
              <Truck size={20} />

              <div>
                <span>In transit</span>
                <strong>{stats.inTransit ?? 0}</strong>
              </div>
            </div>

            <div className="summary-item">
              <Wallet size={20} />

              <div>
                <span>Total shipping charges</span>

                <strong>
                  {formatCurrency(
                    stats.totalShippingCharges
                  )}
                </strong>
              </div>
            </div>

            <div className="summary-item">
              <ContactRound size={20} />

              <div>
                <span>Saved addresses</span>

                <strong>
                  {stats.savedAddresses ?? 0}
                </strong>
              </div>
            </div>

            <div className="summary-item">
              <Clock3 size={20} />

              <div>
                <span>Overdue shipments</span>
                <strong>{stats.overdue ?? 0}</strong>
              </div>
            </div>
          </div>

          {stats.delayed > 0 && (
            <div className="exception-banner">
              <div className="exception-icon">
                <TriangleAlert size={23} />
              </div>

              <div className="exception-copy">
                <strong>
                  Delivery exceptions require attention
                </strong>

                <p>
                  {stats.delayed} shipment(s)
                  currently have a delayed status.
                </p>
              </div>

              <Link
                className="text-link"
                to="/operations?status=Delayed"
              >
                Review shipments
                <ArrowRight size={17} />
              </Link>
            </div>
          )}

          <div className="charts-grid">
            <ShipmentActivity
              data={data.shipmentVolume || []}
            />

            <StatusChart
              data={data.statusDistribution || []}
            />
          </div>

          <RecentShipments
            shipments={data.recentShipments || []}
          />
        </>
      )}

      <ShippingServices />

      <ServiceAreas />
    </div>
  );
}