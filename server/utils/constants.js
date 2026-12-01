const SHIPMENT_STATUSES = [
  "Booked",
  "Picked Up",
  "Sorting",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Delayed",
  "Cancelled",
];

const TRACKING_STAGES = [
  "Booked",
  "Picked Up",
  "Sorting",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

const DELIVERY_OPTIONS = [
  "Standard",
  "Express",
  "Priority",
];

const PARCEL_TYPES = [
  "Documents",
  "Electronics",
  "Clothing",
  "Fragile",
  "Books",
  "Personal Items",
  "Other",
];

const PARCEL_SIZES = [
  "Small",
  "Medium",
  "Large",
  "Extra Large",
];

const SHIPPING_ZONES = [
  "Local",
  "Regional",
  "National",
];

const ADDRESS_TYPES = [
  "Home",
  "Office",
  "Other",
];

const STATUS_DESCRIPTIONS = {
  Booked: "Shipment booking confirmed.",
  "Picked Up": "Parcel collected from the sender.",
  Sorting: "Parcel is being processed at a sorting facility.",
  "In Transit": "Parcel is travelling towards its destination.",
  "Out for Delivery": "Parcel is with the delivery agent.",
  Delivered: "Parcel delivered successfully.",
  Delayed: "Shipment is experiencing a delivery exception.",
  Cancelled: "Shipment has been cancelled.",
};

module.exports = {
  SHIPMENT_STATUSES,
  TRACKING_STAGES,
  DELIVERY_OPTIONS,
  PARCEL_TYPES,
  PARCEL_SIZES,
  SHIPPING_ZONES,
  ADDRESS_TYPES,
  STATUS_DESCRIPTIONS,
};