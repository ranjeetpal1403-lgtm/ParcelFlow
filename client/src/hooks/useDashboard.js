import {
  useEffect,
  useState,
} from "react";

import { dashboardService } from "../services/dashboardService";

import { getApiError } from "../services/api";

export default function useDashboard() {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: "",
    lastUpdated: null,
  });

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        const data =
          await dashboardService.getDashboard(
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        setState({
          data,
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
          error: getApiError(error),
        }));
      }
    }

    loadDashboard();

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