import {
  useEffect,
  useState,
} from "react";

import {
  shipmentService,
} from "../services/shipmentService";

import {
  getApiError,
} from "../services/api";

async function fetchAllShipments(signal) {
  const records = new Map();

  const limit = 50;

  for (let page = 1; page <= 100; page++) {
    const response =
      await shipmentService.getAll(
        { page, limit },
        signal
      );

    const batch = response.data;

    if (!Array.isArray(batch)) {
      throw new Error(
        "Unexpected shipment API response."
      );
    }

    if (batch.length === 0) {
      return [...records.values()];
    }

    const previousSize = records.size;

    for (const item of batch) {
      records.set(item._id, item);
    }

    const pagination =
      response.pagination || {};

    const totalPages = Number(
      pagination.totalPages ??
      pagination.pages ??
      response.totalPages
    );

    const total = Number(
      pagination.total ??
      response.total
    );

    if (
      Number.isFinite(totalPages) &&
      page >= totalPages
    ) {
      return [...records.values()];
    }

    if (
      Number.isFinite(total) &&
      records.size >= total
    ) {
      return [...records.values()];
    }

    if (records.size === previousSize) {
      if (
        Number.isFinite(total) &&
        records.size < total
      ) {
        throw new Error(
          "Shipment pagination could not retrieve all records."
        );
      }

      return [...records.values()];
    }
  }

  throw new Error(
    "Shipment directory exceeds the demonstration loading limit."
  );
}

export default function useOperations() {
  const [state, setState] = useState({
    shipments: [],
    loading: true,
    error: "",
    lastUpdated: null,
  });

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadShipments() {
      try {
        const shipments =
          await fetchAllShipments(
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        setState({
          shipments,
          loading: false,
          error: "",
          lastUpdated: new Date(),
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setState((previous) => ({
          ...previous,
          loading: false,
          error: getApiError(
            error,
            error.message
          ),
        }));
      }
    }

    loadShipments();

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  function refresh() {
    setState((previous) => ({
      ...previous,
      loading: true,
      error: "",
    }));

    setRefreshKey(
      (value) => value + 1
    );
  }

  function replaceShipment(shipment) {
    setState((previous) => ({
      ...previous,

      shipments: previous.shipments.map(
        (item) =>
          item._id === shipment._id
            ? {
                ...item,
                ...shipment,
              }
            : item
      ),
    }));
  }

  return {
    ...state,
    refresh,
    replaceShipment,
  };
}