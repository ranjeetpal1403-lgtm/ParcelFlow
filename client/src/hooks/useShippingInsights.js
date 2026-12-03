import {
  useEffect,
  useState,
} from "react";

import {
  shippingInsightsService,
} from "../services/shippingInsightsService";

import {
  getApiError,
} from "../services/api";

export default function useShippingInsights(
  range
) {
  const [result, setResult] =
    useState(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadInsights() {
      try {
        const data =
          await shippingInsightsService
            .getInsights(
              range,
              controller.signal
            );

        if (controller.signal.aborted) {
          return;
        }

        if (!data?.summary) {
          throw new Error(
            "Unexpected analytics response."
          );
        }

        setResult({
          range,
          refreshKey,
          data,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setResult((previous) => ({
          range,
          refreshKey,

          data:
            previous?.range === range
              ? previous.data
              : null,

          error: getApiError(
            error,
            error.message
          ),
        }));
      }
    }

    loadInsights();

    return () => {
      controller.abort();
    };
  }, [range, refreshKey]);

  const matching =
    result?.range === range
      ? result
      : null;

  const pending =
    !matching ||
    matching.refreshKey !== refreshKey;

  return {
    data: matching?.data || null,

    loading:
      pending && !matching?.data,

    refreshing:
      pending && Boolean(matching?.data),

    error:
      pending
        ? ""
        : matching?.error || "",

    refresh() {
      setRefreshKey(
        (value) => value + 1
      );
    },
  };
}