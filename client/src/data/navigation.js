import {
  LayoutDashboard,
  PackagePlus,
  MapPin,
  Truck,
  BrainCircuit,
} from "lucide-react";

export const navigation = [
  {
    label: "Courier Dashboard",
    shortLabel: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },

  {
    label: "Shipment Booking",
    shortLabel: "Booking",
    path: "/booking",
    icon: PackagePlus,
  },

  {
    label: "Parcel Tracking",
    shortLabel: "Tracking",
    path: "/tracking",
    icon: MapPin,
  },

  {
    label: "Delivery Operations",
    shortLabel: "Operations",
    path: "/operations",
    icon: Truck,
  },

  {
    label: "AI Shipping Insights",
    shortLabel: "AI Insights",
    path: "/insights",
    icon: BrainCircuit,
  },
];