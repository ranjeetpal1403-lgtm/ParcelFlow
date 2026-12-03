import {
  useState,
} from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  Plus,
  RefreshCw,
  Clock3,
  CircleAlert,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";

import OperationsStats from "../components/operations/OperationsStats";
import OperationsTabs from "../components/operations/OperationsTabs";
import ShipmentFilters from "../components/operations/ShipmentFilters";
import ShipmentTable from "../components/operations/ShipmentTable";
import Pagination from "../components/operations/Pagination";
import ShipmentDetails from "../components/operations/ShipmentDetails";
import AddressBook from "../components/operations/AddressBook";
import ExceptionsPanel from "../components/operations/ExceptionsPanel";

import useOperations from "../hooks/useOperations";

import {
  OPERATIONS_TABS,
  SHIPMENT_STATUSES,
  SERVICE_OPTIONS,
  PAGE_SIZE_OPTIONS,
} from "../data/operations";

import {
  filterShipments,
  paginateItems,
  calculateOperationsStats,
} from "../utils/operationsUtils";

import {
  formatDateTime,
} from "../utils/formatters";

import {
  readStorage,
  writeStorage,
} from "../utils/storage";

import "../styles/operations.css";

export default function OperationsPage() {
  const [params, setParams] =
    useSearchParams();

  const requestedTab =
    params.get("tab");

  const activeTab =
    OPERATIONS_TABS.some(
      (tab) => tab.id === requestedTab
    )
      ? requestedTab
      : "shipments";

  const requestedStatus =
    params.get("status");

  const requestedService =
    params.get("service");

  const filters = {
    search: params.get("search") || "",

    status:
      SHIPMENT_STATUSES.includes(
        requestedStatus
      )
        ? requestedStatus
        : "All",

    service:
      SERVICE_OPTIONS.includes(
        requestedService
      )
        ? requestedService
        : "All",

    sort:
      [
        "newest",
        "oldest",
        "highest-charge",
      ].includes(params.get("sort"))
        ? params.get("sort")
        : "newest",
  };

  const page = Math.max(
    1,
    Number.parseInt(
      params.get("page") || "1",
      10
    ) || 1
  );

  const [pageSize, setPageSize] =
    useState(() => {
      const saved = Number(
        readStorage(
          "operations-page-size",
          10
        )
      );

      return PAGE_SIZE_OPTIONS.includes(saved)
        ? saved
        : 10;
    });

  const [selectedId, setSelectedId] =
    useState(null);

  const operations = useOperations();

  const stats = calculateOperationsStats(
    operations.shipments
  );

  const filtered = filterShipments(
    operations.shipments,
    filters
  );

  const pagination = paginateItems(
    filtered,
    page,
    pageSize
  );

  function changeFilter(field, value) {
    const next =
      new URLSearchParams(params);

    if (
      !value ||
      value === "All"
    ) {
      next.delete(field);
    } else {
      next.set(field, value);
    }

    next.delete("page");

    setParams(
      next,
      { replace: true }
    );
  }

  function resetFilters() {
    const next =
      new URLSearchParams(params);

    [
      "search",
      "status",
      "service",
      "sort",
      "page",
    ].forEach(
      (key) => next.delete(key)
    );

    setParams(next);
  }

  function changeTab(tab) {
    setSelectedId(null);

    const next =
      new URLSearchParams(params);

    if (tab === "shipments") {
      next.delete("tab");
    } else {
      next.set("tab", tab);
    }

    next.delete("page");

    setParams(next);
  }

  function changePage(value) {
    const next =
      new URLSearchParams(params);

    next.set(
      "page",
      String(value)
    );

    setParams(next);
  }

  function changePageSize(value) {
    setPageSize(value);

    writeStorage(
      "operations-page-size",
      value
    );

    changePage(1);
  }

  function openShipment(id) {
    setSelectedId(id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function closeShipment() {
    setSelectedId(null);

    operations.refresh();
  }

  function handleShipmentChanged(shipment) {
    operations.replaceShipment(
      shipment
    );
  }

  return (
    <div className="operations-page page-stack">
      <PageHeader
        eyebrow="OPERATIONS WORKSPACE"
        title={
          selectedId
            ? "Shipment Management"
            : "Delivery Operations"
        }
        description="Manage shipments, customer addresses and delivery exceptions."
        actions={
          !selectedId && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={
                  operations.refresh
                }
                disabled={
                  operations.loading
                }
              >
                <RefreshCw
                  size={17}
                  className={
                    operations.loading
                      ? "rotate-animation"
                      : ""
                  }
                />

                Refresh
              </button>

              <Link
                to="/booking"
                className="btn btn-primary"
              >
                <Plus size={18} />
                New shipment
              </Link>
            </>
          )
        }
      />

      {selectedId ? (
        <ShipmentDetails
          key={selectedId}
          shipmentId={selectedId}
          onClose={closeShipment}
          onShipmentChanged={
            handleShipmentChanged
          }
        />
      ) : (
        <>
          {operations.lastUpdated && (
            <>
              <OperationsStats
                stats={stats}
              />

              <div className="operations-updated">
                <Clock3 size={15} />

                <span>
                  Directory refreshed:
                  {" "}
                  {formatDateTime(
                    operations.lastUpdated
                  )}
                </span>
              </div>
            </>
          )}

          <OperationsTabs
            activeTab={activeTab}
            onChange={changeTab}
            exceptionCount={
              stats.exceptions
            }
          />

          {activeTab === "addresses" ? (
            <>
              {operations.error && (
                <div
                  className="booking-warning"
                  role="alert"
                >
                  <CircleAlert size={19} />

                  <span>
                    Shipment statistics could
                    not be refreshed.
                  </span>
                </div>
              )}

              <AddressBook />
            </>
          ) : (
            <>
              {operations.loading &&
                !operations.lastUpdated && (
                  <section className="surface-card">
                    <LoadingState message="Loading delivery operations..." />
                  </section>
                )}

              {operations.error && (
                <section className="surface-card">
                  <ErrorState
                    message={operations.error}
                    onRetry={operations.refresh}
                  />
                </section>
              )}

              {!operations.error &&
                operations.lastUpdated &&
                activeTab === "shipments" && (
                  <section className="surface-card operations-directory">
                    <ShipmentFilters
                      filters={filters}
                      onChange={changeFilter}
                      onReset={resetFilters}
                      resultCount={
                        filtered.length
                      }
                    />

                    <ShipmentTable
                      shipments={
                        pagination.items
                      }
                      onManage={openShipment}
                    />

                    <Pagination
                      pagination={pagination}
                      pageSize={pageSize}
                      onPageChange={changePage}
                      onPageSizeChange={
                        changePageSize
                      }
                    />
                  </section>
                )}

              {!operations.error &&
                operations.lastUpdated &&
                activeTab === "exceptions" && (
                  <ExceptionsPanel
                    shipments={
                      operations.shipments
                    }
                    onManage={openShipment}
                  />
                )}
            </>
          )}
        </>
      )}
    </div>
  );
}