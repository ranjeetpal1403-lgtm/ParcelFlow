import {
  Truck,
  Zap,
  Crown,
  Building2,
  Map,
  Globe,
} from "lucide-react";

export const shippingServices = [
  {
    name: "Standard",
    icon: Truck,
    description:
      "Reliable everyday shipping at affordable rates.",
    duration: "1–6 days",
    multiplier: "1× base tariff",
    theme: "blue",
  },

  {
    name: "Express",
    icon: Zap,
    description:
      "Accelerated delivery for time-sensitive parcels.",
    duration: "1–3 days",
    multiplier: "1.5× base tariff",
    theme: "amber",
  },

  {
    name: "Priority",
    icon: Crown,
    description:
      "Our fastest simulated shipping service.",
    duration: "1–2 days",
    multiplier: "2× base tariff",
    theme: "purple",
  },
];

export const serviceAreas = [
  {
    name: "Local Delivery",
    icon: Building2,
    description:
      "Convenient pickup and delivery within the same city.",
    examples: "Jaipur → Jaipur",
    duration: "1–2 days",
    theme: "blue",
  },

  {
    name: "Regional Delivery",
    icon: Map,
    description:
      "Connect customers across cities in the same state.",
    examples: "Jaipur → Udaipur",
    duration: "1–4 days",
    theme: "green",
  },

  {
    name: "National Delivery",
    icon: Globe,
    description:
      "Long-distance shipping between Indian states.",
    examples: "Delhi → Mumbai",
    duration: "1–6 days",
    theme: "purple",
  },
];