export const OPERATIONS_TABS = [
  {
    id: "shipments",
    label: "Shipments",
  },
  {
    id: "addresses",
    label: "Address book",
  },
  {
    id: "exceptions",
    label: "Delivery exceptions",
  },
];

export const SHIPMENT_STATUSES = [
  "Booked",
  "Picked Up",
  "Sorting",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Delayed",
  "Cancelled",
];

export const ADDRESS_TYPES = [
  "Home",
  "Office",
  "Other",
];

export const SERVICE_OPTIONS = [
  "Standard",
  "Express",
  "Priority",
];

export const PAGE_SIZE_OPTIONS = [
  5,
  10,
  20,
  50,
];

export const TERMINAL_STATUSES = [
  "Delivered",
  "Cancelled",
];

export const STATUS_DESCRIPTIONS = {
  "Picked Up": "Parcel collected from sender.",
  Sorting: "Parcel received at sorting facility.",
  "In Transit": "Parcel dispatched towards destination.",
  "Out for Delivery": "Parcel assigned for final delivery.",
  Delivered: "Parcel delivered successfully.",
  Delayed: "Delivery exception recorded.",
  Cancelled: "Shipment cancelled.",
};

export function createEmptyAddress() {
  return {
    label: "",
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    type: "Home",
    instructions: "",
    isDefault: false,
  };
}