export const BOOKING_STEPS = [
  {
    number: 1,
    title: "Addresses",
    description: "Pickup and delivery",
  },
  {
    number: 2,
    title: "Parcel details",
    description: "Package and service",
  },
  {
    number: 3,
    title: "Review & book",
    description: "Confirm shipment",
  },
];

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const PARCEL_TYPES = [
  "Documents",
  "Electronics",
  "Clothing",
  "Fragile",
  "Books",
  "Personal Items",
  "Other",
];

export const PARCEL_SIZES = [
  {
    name: "Small",
    description: "Documents and small accessories",
    dimensions: "20 × 15 × 10 cm",
    length: 20,
    width: 15,
    height: 10,
  },
  {
    name: "Medium",
    description: "Clothes and everyday parcels",
    dimensions: "35 × 25 × 20 cm",
    length: 35,
    width: 25,
    height: 20,
  },
  {
    name: "Large",
    description: "Larger packages and electronics",
    dimensions: "50 × 40 × 35 cm",
    length: 50,
    width: 40,
    height: 35,
  },
  {
    name: "Extra Large",
    description: "Bulky and oversized packages",
    dimensions: "70 × 50 × 50 cm",
    length: 70,
    width: 50,
    height: 50,
  },
];

export const DELIVERY_OPTIONS = [
  {
    name: "Standard",
    title: "Standard Delivery",
    description: "Reliable and economical",
    duration: "1–6 days",
    multiplier: 1,
    theme: "blue",
  },
  {
    name: "Express",
    title: "Express Delivery",
    description: "Faster delivery for urgent parcels",
    duration: "1–3 days",
    multiplier: 1.5,
    theme: "amber",
  },
  {
    name: "Priority",
    title: "Priority Delivery",
    description: "Our fastest delivery option",
    duration: "1–2 days",
    multiplier: 2,
    theme: "purple",
  },
];

export function createEmptyContact() {
  return {
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  };
}

export function createInitialBooking() {
  return {
    sender: createEmptyContact(),

    receiver: createEmptyContact(),

    parcel: {
      type: "",
      size: "Small",
      weight: "",
      length: "",
      width: "",
      height: "",
      description: "",
    },

    deliveryOption: "Standard",

    deliveryInstructions: "",
  };
}

export const BOOKING_DRAFT_KEY =
  "booking-draft";

export const BOOKING_DRAFT_VERSION = 1;