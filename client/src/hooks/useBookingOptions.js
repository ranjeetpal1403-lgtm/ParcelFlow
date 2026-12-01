import {
  useEffect,
  useState,
} from "react";

import {
  dashboardService,
} from "../services/dashboardService";

import {
  addressService,
} from "../services/addressService";

import {
  getApiError,
} from "../services/api";

export default function useBookingOptions() {
  const [state, setState] = useState({
    constants: {},
    addresses: [],
    loading: true,
    error: "",
  });

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadOptions() {
      const [
        constantsResult,
        addressesResult,
      ] = await Promise.allSettled([
        dashboardService.getConstants(),
        addressService.getAll(
          controller.signal
        ),
      ]);

      if (controller.signal.aborted) {
        return;
      }

      const errors = [];

      if (
        constantsResult.status === "rejected"
      ) {
        errors.push(
          getApiError(constantsResult.reason)
        );
      }

      if (
        addressesResult.status === "rejected"
      ) {
        errors.push(
          "Saved addresses could not be loaded."
        );
      }

      setState({
        constants:
          constantsResult.status === "fulfilled"
            ? constantsResult.value
            : {},

        addresses:
          addressesResult.status === "fulfilled"
            ? addressesResult.value
            : [],

        loading: false,

        error: errors.join(" "),
      });
    }

    loadOptions();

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

    setRefreshKey((value) => value + 1);
  }

  return {
    ...state,
    refresh,
  };
}