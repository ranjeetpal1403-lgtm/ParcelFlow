import {
  TERMINAL_STATUSES,
  ADDRESS_TYPES,
  createEmptyAddress,
} from "../data/operations";

import {
  validateContact,
} from "./bookingValidation";

export function isActiveShipment(shipment) {
  return !TERMINAL_STATUSES.includes(
    shipment.status
  );
}

export function isOverdueShipment(shipment) {
  if (
    !isActiveShipment(shipment) ||
    !shipment.estimatedDelivery
  ) {
    return false;
  }

  const date = new Date(
    shipment.estimatedDelivery
  );

  return (
    Number.isFinite(date.getTime()) &&
    date.getTime() < Date.now()
  );
}

export function hasDeliveryException(shipment) {
  return (
    shipment.status === "Delayed" ||
    isOverdueShipment(shipment)
  );
}

export function filterShipments(
  shipments,
  filters
) {
  const query = String(
    filters.search || ""
  ).trim().toLowerCase();

  const filtered = shipments.filter(
    (shipment) => {
      const searchable = [
        shipment.trackingNumber,
        shipment.sender?.name,
        shipment.sender?.city,
        shipment.receiver?.name,
        shipment.receiver?.city,
        shipment.parcel?.type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const searchMatches =
        !query ||
        searchable.includes(query);

      const statusMatches =
        !filters.status ||
        filters.status === "All" ||
        shipment.status === filters.status;

      const serviceMatches =
        !filters.service ||
        filters.service === "All" ||
        shipment.deliveryOption === filters.service;

      return (
        searchMatches &&
        statusMatches &&
        serviceMatches
      );
    }
  );

  return filtered.sort((a, b) => {
    const first =
      new Date(a.createdAt).getTime() || 0;

    const second =
      new Date(b.createdAt).getTime() || 0;

    if (filters.sort === "oldest") {
      return first - second;
    }

    if (filters.sort === "highest-charge") {
      return (
        Number(b.shippingCharge || 0) -
        Number(a.shippingCharge || 0)
      );
    }

    return second - first;
  });
}

export function paginateItems(
  items,
  page,
  pageSize
) {
  const total = items.length;

  const totalPages = Math.max(
    1,
    Math.ceil(total / pageSize)
  );

  const currentPage = Math.max(
    1,
    Math.min(page, totalPages)
  );

  const start =
    (currentPage - 1) * pageSize;

  return {
    items: items.slice(
      start,
      start + pageSize
    ),

    total,
    totalPages,
    currentPage,

    start: total ? start + 1 : 0,

    end: Math.min(
      start + pageSize,
      total
    ),
  };
}

export function calculateOperationsStats(
  shipments
) {
  return {
    total: shipments.length,

    active: shipments.filter(
      isActiveShipment
    ).length,

    delivered: shipments.filter(
      (item) => item.status === "Delivered"
    ).length,

    delayed: shipments.filter(
      (item) => item.status === "Delayed"
    ).length,

    overdue: shipments.filter(
      isOverdueShipment
    ).length,

    cancelled: shipments.filter(
      (item) => item.status === "Cancelled"
    ).length,

    exceptions: shipments.filter(
      hasDeliveryException
    ).length,
  };
}

export function normalizeAddress(address) {
  const result = createEmptyAddress();

  for (const key of Object.keys(result)) {
    if (key === "isDefault") {
      result[key] = Boolean(
        address?.[key]
      );
    } else {
      result[key] = String(
        address?.[key] ??
        result[key]
      );
    }
  }

  return result;
}

export function validateAddress(address) {
  const contactErrors = validateContact(
    address,
    "address"
  );

  const errors = Object.fromEntries(
    Object.entries(contactErrors).map(
      ([key, message]) => [
        key.replace("address.", ""),
        message,
      ]
    )
  );

  if (!address.label.trim()) {
    errors.label = "Address label is required.";
  } else if (address.label.length > 50) {
    errors.label =
      "Label cannot exceed 50 characters.";
  }

  if (!ADDRESS_TYPES.includes(address.type)) {
    errors.type = "Select an address type.";
  }

  if (address.instructions.length > 500) {
    errors.instructions =
      "Instructions cannot exceed 500 characters.";
  }

  return errors;
}

export function createAddressPayload(address) {
  const result = normalizeAddress(address);

  for (const key of Object.keys(result)) {
    if (typeof result[key] === "string") {
      result[key] = result[key].trim();
    }
  }

  result.email =
    result.email.toLowerCase();

  return result;
}

export function filterAddresses(
  addresses,
  search
) {
  const query = search
    .trim()
    .toLowerCase();

  return addresses
    .filter((address) => {
      const text = [
        address.label,
        address.name,
        address.city,
        address.state,
        address.type,
        address.pincode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return text.includes(query);
    })
    .sort(
      (a, b) =>
        Number(Boolean(b.isDefault)) -
        Number(Boolean(a.isDefault))
    );
}