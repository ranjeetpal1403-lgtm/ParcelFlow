import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  shipmentService,
} from "../services/shipmentService";

import {
  getApiError,
} from "../services/api";

import {
  saveRecentTracking,
} from "../utils/storage";

import {
  normalizeTrackingNumber,
  isValidTrackingNumber,
  isTerminalStatus,
} from "../utils/trackingUtils";

import {
  TRACKING_REFRESH_INTERVAL,
} from "../data/tracking";

export default function useTracking(
  trackingNumber,
  autoRefresh = false
) {
  const number = normalizeTrackingNumber(
    trackingNumber
  );

  const valid =
    isValidTrackingNumber(number);

  const [result, setResult] =
    useState(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const requestRef = useRef(null);

  useEffect(() => {
    if (!number || !valid) {
      return;
    }

    const controller =
      new AbortController();

    requestRef.current = controller;

    async function loadShipment() {
      try {
        const shipment =
          await shipmentService.track(
            number,
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        saveRecentTracking(number);

        setResult({
          number,
          refreshKey,
          shipment,
          error: "",
          errorType: "",
          lastUpdated: new Date(),
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setResult((previous) => ({
          number,
          refreshKey,

          shipment:
            previous?.number === number &&
            error.response?.status !== 404
              ? previous.shipment
              : null,

          error: getApiError(error),

          errorType:
            error.response?.status === 404
              ? "not-found"
              : "request-error",

          lastUpdated:
            previous?.number === number
              ? previous.lastUpdated
              : null,
        }));
      }
    }

    loadShipment();

    return () => {
      controller.abort();

      if (
        requestRef.current === controller
      ) {
        requestRef.current = null;
      }
    };
  }, [number, valid, refreshKey]);

  const matchingResult =
    valid &&
    number &&
    result?.number === number
      ? result
      : null;

  const shipment =
    matchingResult?.shipment || null;

  const pending =
    Boolean(number && valid) &&
    (
      !matchingResult ||
      matchingResult.refreshKey !== refreshKey
    );

  const terminal =
    isTerminalStatus(shipment?.status);

  useEffect(() => {
    if (
      !autoRefresh ||
      !shipment ||
      terminal ||
      pending
    ) {
      return;
    }

    const timer = setInterval(() => {
      setRefreshKey((value) => value + 1);
    }, TRACKING_REFRESH_INTERVAL);

    return () => {
      clearInterval(timer);
    };
  }, [
    autoRefresh,
    shipment,
    terminal,
    pending,
  ]);

  function refresh() {
    if (!number || !valid) {
      return;
    }

    requestRef.current?.abort();

    setRefreshKey((value) => value + 1);
  }

  return {
    number,
    valid,

    shipment,

    loading:
      pending && !shipment,

    refreshing:
      pending && Boolean(shipment),

    error:
      pending
        ? ""
        : matchingResult?.error || "",

    errorType:
      pending
        ? ""
        : matchingResult?.errorType || "",

    lastUpdated:
      matchingResult?.lastUpdated || null,

    terminal,

    refresh,
  };
}