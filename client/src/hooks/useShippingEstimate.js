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

import {
  createEstimatePayload,
  validateParcelStep,
  hasErrors,
} from "../utils/bookingValidation";

export default function useShippingEstimate(
  booking,
  constants,
  enabled = true
) {
  const [result, setResult] = useState(null);

  const [retryKey, setRetryKey] =
    useState(0);

  const addressesReady = Boolean(
    booking.sender.city.trim() &&
    booking.sender.state &&
    booking.receiver.city.trim() &&
    booking.receiver.state
  );

  const parcelReady = !hasErrors(
    validateParcelStep(
      booking,
      constants
    )
  );

  const ready =
    enabled &&
    addressesReady &&
    parcelReady;

  const requestKey = ready
    ? JSON.stringify(
        createEstimatePayload(booking)
      )
    : "";

  useEffect(() => {
    if (!requestKey) {
      return;
    }

    const controller =
      new AbortController();

    const timer = setTimeout(
      async () => {
        try {
          const payload =
            JSON.parse(requestKey);

          const estimate =
            await shipmentService.estimate(
              payload,
              controller.signal
            );

          if (controller.signal.aborted) {
            return;
          }

          setResult({
            requestKey,
            retryKey,
            estimate,
            error: "",
          });
        } catch (error) {
          if (controller.signal.aborted) {
            return;
          }

          setResult({
            requestKey,
            retryKey,
            estimate: null,
            error: getApiError(error),
          });
        }
      },
      450
    );

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [requestKey, retryKey]);

  const currentResult =
    ready &&
    result?.requestKey === requestKey &&
    result?.retryKey === retryKey
      ? result
      : null;

  return {
    ready,

    loading:
      ready && !currentResult,

    estimate:
      currentResult?.estimate || null,

    error:
      currentResult?.error || "",

    retry() {
      setRetryKey((value) => value + 1);
    },
  };
}