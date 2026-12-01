export const TRACKING_STAGES = [
  {
    status: "Booked",
    label: "Booked",
    description: "Shipment booking confirmed",
    icon: "clipboard",
  },
  {
    status: "Picked Up",
    label: "Picked up",
    description: "Parcel collected from sender",
    icon: "package",
  },
  {
    status: "Sorting",
    label: "Sorting",
    description: "Processing at sorting facility",
    icon: "warehouse",
  },
  {
    status: "In Transit",
    label: "In transit",
    description: "Travelling to destination",
    icon: "truck",
  },
  {
    status: "Out for Delivery",
    label: "Out for delivery",
    description: "With the delivery agent",
    icon: "map",
  },
  {
    status: "Delivered",
    label: "Delivered",
    description: "Successfully delivered",
    icon: "check",
  },
];

export const STATUS_INFORMATION = {
  Booked: {
    title: "Your shipment is booked",
    description:
      "Your booking has been confirmed. The parcel is awaiting pickup.",
    theme: "blue",
  },

  "Picked Up": {
    title: "Your parcel has been collected",
    description:
      "The parcel has been collected and is moving towards a processing facility.",
    theme: "blue",
  },

  Sorting: {
    title: "Your parcel is being processed",
    description:
      "The shipment is being sorted and prepared for transportation.",
    theme: "purple",
  },

  "In Transit": {
    title: "Your parcel is on its way",
    description:
      "The shipment is travelling towards its destination.",
    theme: "blue",
  },

  "Out for Delivery": {
    title: "Your parcel is out for delivery",
    description:
      "The shipment has reached the final delivery stage.",
    theme: "blue",
  },

  Delivered: {
    title: "Your parcel has been delivered",
    description:
      "The shipment has successfully completed its delivery journey.",
    theme: "green",
  },

  Delayed: {
    title: "Your shipment is experiencing a delay",
    description:
      "A delivery exception has affected the expected shipment timeline.",
    theme: "amber",
  },

  Cancelled: {
    title: "This shipment has been cancelled",
    description:
      "The delivery process has been stopped.",
    theme: "red",
  },
};

export const DEMO_TRACKING_NUMBERS = [
  {
    number: "PF-DEMO-1001",
    status: "Delivered",
    route: "Jaipur → New Delhi",
  },
  {
    number: "PF-DEMO-1004",
    status: "In Transit",
    route: "New Delhi → Mumbai",
  },
  {
    number: "PF-DEMO-1002",
    status: "Delayed",
    route: "Mumbai → Pune",
  },
  {
    number: "PF-DEMO-1008",
    status: "Booked",
    route: "Jaipur → Jaipur",
  },
];

export const TERMINAL_STATUSES = [
  "Delivered",
  "Cancelled",
];

export const TRACKING_REFRESH_INTERVAL = 30000;