import {
  TRACKING_STAGES,
  STATUS_INFORMATION,
  TERMINAL_STATUSES,
} from "../data/tracking";

const DAY_MS = 24 * 60 * 60 * 1000;

export function normalizeTrackingNumber(value) {
  return String(value ?? "")
    .trim()
    .toUpperCase();
}

export function isValidTrackingNumber(value) {
  return /^[A-Z0-9-]{4,60}$/.test(
    normalizeTrackingNumber(value)
  );
}

export function isTerminalStatus(status) {
  return TERMINAL_STATUSES.includes(status);
}

export function getStatusInformation(status) {
  return (
    STATUS_INFORMATION[status] || {
      title: "Shipment status unavailable",
      description:
        "Please refresh to retrieve the latest shipment information.",
      theme: "blue",
    }
  );
}

export function getTrackingHistory(shipment) {
  const history = Array.isArray(
    shipment?.trackingHistory
  )
    ? shipment.trackingHistory
    : [];

  return [...history].sort((a, b) => {
    const first =
      new Date(a.timestamp).getTime() || 0;

    const second =
      new Date(b.timestamp).getTime() || 0;

    return first - second;
  });
}

export function getLatestTrackingEvent(shipment) {
  const history = getTrackingHistory(shipment);

  return history[history.length - 1] || null;
}

export function getCurrentStageIndex(shipment) {
  if (!shipment) {
    return -1;
  }

  const directIndex = TRACKING_STAGES.findIndex(
    (stage) => stage.status === shipment.status
  );

  if (directIndex !== -1) {
    return directIndex;
  }

  const history = getTrackingHistory(
    shipment
  ).reverse();

  const lastNormalEvent = history.find(
    (event) =>
      TRACKING_STAGES.some(
        (stage) => stage.status === event.status
      )
  );

  return TRACKING_STAGES.findIndex(
    (stage) =>
      stage.status === lastNormalEvent?.status
  );
}

export function getDeliveryProgress(shipment) {
  const currentIndex =
    getCurrentStageIndex(shipment);

  const lastIndex =
    TRACKING_STAGES.length - 1;

  if (
    shipment?.status === "Delivered"
  ) {
    return 100;
  }

  if (currentIndex < 0) {
    return 0;
  }

  return Math.round(
    (currentIndex / lastIndex) * 100
  );
}

export function getDeliveryStages(shipment) {
  const currentIndex =
    getCurrentStageIndex(shipment);

  const history =
    getTrackingHistory(shipment);

  const delayed =
    shipment?.status === "Delayed";

  const cancelled =
    shipment?.status === "Cancelled";

  const delivered =
    shipment?.status === "Delivered";

  return TRACKING_STAGES.map(
    (stage, index) => {
      const event = history.find(
        (item) =>
          item.status === stage.status
      );

      let state = "pending";

      if (
        event &&
        (
          delivered ||
          cancelled ||
          index < currentIndex
        )
      ) {
        state = "completed";
      } else if (
        index === currentIndex &&
        !cancelled
      ) {
        state = delayed
          ? "delayed"
          : "active";
      } else if (
        cancelled &&
        !event
      ) {
        state = "cancelled";
      }

      return {
        ...stage,
        state,
        timestamp: event?.timestamp || null,
        location: event?.location || "",
      };
    }
  );
}

export function getDeliveryDateInformation(
  shipment
) {
  const estimated = shipment?.estimatedDelivery
    ? new Date(shipment.estimatedDelivery)
    : null;

  const original =
    shipment?.originalEstimatedDelivery
      ? new Date(
          shipment.originalEstimatedDelivery
        )
      : null;

  const actual = shipment?.actualDelivery
    ? new Date(shipment.actualDelivery)
    : null;

  const validEstimated =
    estimated &&
    Number.isFinite(estimated.getTime());

  const validOriginal =
    original &&
    Number.isFinite(original.getTime());

  const validActual =
    actual &&
    Number.isFinite(actual.getTime());

  const isRevised = Boolean(
    validEstimated &&
    validOriginal &&
    estimated.getTime() > original.getTime()
  );

  const delayDays = isRevised
    ? Math.ceil(
        (
          estimated.getTime() -
          original.getTime()
        ) / DAY_MS
      )
    : 0;

  const overdue = Boolean(
    validEstimated &&
    !isTerminalStatus(shipment?.status) &&
    estimated.getTime() < Date.now()
  );

  const deliveredLate = Boolean(
    validActual &&
    validOriginal &&
    actual.getTime() > original.getTime()
  );

  return {
    estimatedDelivery:
      validEstimated ? estimated : null,

    originalEstimatedDelivery:
      validOriginal ? original : null,

    actualDelivery:
      validActual ? actual : null,

    isRevised,
    delayDays,
    overdue,
    deliveredLate,
  };
}

export function getStageStateLabel(state) {
  const labels = {
    completed: "Completed",
    active: "Current stage",
    pending: "Pending",
    delayed: "Delayed",
    cancelled: "Not proceeding",
  };

  return labels[state] || "Pending";
}

export function createTrackingLink(number) {
  return (
    `${window.location.origin}` +
    `/tracking?number=${encodeURIComponent(
      normalizeTrackingNumber(number)
    )}`
  );
}