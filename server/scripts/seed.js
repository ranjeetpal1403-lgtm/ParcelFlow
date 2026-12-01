require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("../config/db");

const Shipment = require("../models/Shipment");
const Address = require("../models/Address");

const mockShipments = require(
  "../data/mockShipments.json"
);

const {
  TRACKING_STAGES,
} = require("../utils/constants");

const {
  calculateShippingCharge,
} = require("../services/pricingService");

const {
  createTrackingEvent,
} = require("../services/trackingService");

const DAY = 24 * 60 * 60 * 1000;

const createContact = (
  name,
  city,
  state,
  pincode,
  number
) => {
  return {
    name,

    phone:
      "90000" +
      String(number).padStart(5, "0"),

    email:
      `demo${number}@example.com`,

    address:
      "Demo Address, Sample Residential Area",

    city,
    state,
    pincode,
  };
};

const createMockShipment = (record, index) => {
  const bookingDate = new Date(
    Date.now() - record.daysAgo * DAY
  );

  const sender = createContact(
    record.senderName,
    record.origin,
    record.originState,
    record.originPin,
    index + 1
  );

  const receiver = createContact(
    record.receiverName,
    record.destination,
    record.destinationState,
    record.destinationPin,
    index + 101
  );

  const parcel = {
    type: record.parcelType,
    size: record.size,
    weight: record.weight,
    length: 0,
    width: 0,
    height: 0,
    description: "Demonstration shipment",
  };

  const estimate = calculateShippingCharge({
    sender,
    receiver,
    parcel,
    deliveryOption: record.deliveryOption,
    bookingDate,
  });

  const actualDelivery =
    record.status === "Delivered"
      ? new Date(
          bookingDate.getTime() +
            record.deliveryDays * DAY
        )
      : null;

  const originalEstimatedDelivery =
    new Date(estimate.estimatedDelivery);

  let estimatedDelivery = new Date(
    originalEstimatedDelivery
  );

  if (record.status === "Delayed") {
    estimatedDelivery = new Date(
      Math.max(
        Date.now(),
        originalEstimatedDelivery.getTime()
      ) +
        2 * DAY
    );
  }

  const endTime = actualDelivery
    ? actualDelivery.getTime()
    : Math.max(
        bookingDate.getTime(),
        Date.now() - 60 * 60 * 1000
      );

  let stages = [];

  if (record.status === "Delayed") {
    stages = [
      "Booked",
      "Picked Up",
      "Sorting",
      "In Transit",
      "Delayed",
    ];
  } else if (record.status === "Cancelled") {
    stages = [
      "Booked",
      "Cancelled",
    ];
  } else {
    const stageIndex =
      TRACKING_STAGES.indexOf(record.status);

    stages = TRACKING_STAGES.slice(
      0,
      stageIndex + 1
    );
  }

  const trackingHistory = stages.map(
    (status, stageIndex) => {
      const progress =
        stages.length === 1
          ? 0
          : stageIndex /
            (stages.length - 1);

      const timestamp = new Date(
        bookingDate.getTime() +
          (endTime - bookingDate.getTime()) *
            progress
      );

      const destinationStage = [
        "Out for Delivery",
        "Delivered",
      ].includes(status);

      return createTrackingEvent({
        status,

        location: destinationStage
          ? record.destination
          : status === "In Transit"
          ? `${record.origin} → ${record.destination}`
          : record.origin,

        description:
          status === "Delayed"
            ? record.exceptionReason
            : undefined,

        timestamp,
      });
    }
  );

  return {
    trackingNumber: `PF-DEMO-${record.id}`,

    sender,
    receiver,
    parcel,

    deliveryOption:
      record.deliveryOption,

    shippingZone:
      estimate.shippingZone,

    shippingCharge:
      estimate.total,

    status: record.status,

    estimatedDelivery,
    originalEstimatedDelivery,
    actualDelivery,

    trackingHistory,

    deliveryInstructions:
      "Please contact the receiver before delivery.",

    exceptionReason:
      record.exceptionReason || "",

    source: "demo",

    createdAt: bookingDate,
    updatedAt: new Date(),
  };
};

const seedDatabase = async () => {
  try {
    await connectDB();

    await Shipment.init();

    let inserted = 0;
    let skipped = 0;

    for (
      let index = 0;
      index < mockShipments.length;
      index++
    ) {
      const data = createMockShipment(
        mockShipments[index],
        index
      );

      const exists = await Shipment.exists({
        trackingNumber: data.trackingNumber,
      });

      if (exists) {
        skipped++;
        continue;
      }

      await Shipment.create(data);

      inserted++;
    }

    const demoAddresses = [
      {
        label: "Demo Home",
        name: "Demo Customer",
        phone: "9000000501",
        email: "home@example.com",
        address: "Sample Residential Area",
        city: "Jaipur",
        state: "Rajasthan",
        pincode: "302001",
        type: "Home",
        instructions:
          "Call before arriving.",
        isDefault: false,
      },
      {
        label: "Demo Office",
        name: "Demo Customer",
        phone: "9000000502",
        email: "office@example.com",
        address: "Sample Business Area",
        city: "Udaipur",
        state: "Rajasthan",
        pincode: "313001",
        type: "Office",
        instructions:
          "Deliver during office hours.",
        isDefault: false,
      },
    ];

    let addressesInserted = 0;

    for (const data of demoAddresses) {
      const exists = await Address.exists({
        label: data.label,
        email: data.email,
      });

      if (!exists) {
        await Address.create(data);
        addressesInserted++;
      }
    }

    console.log("");
    console.log(
      "========================================="
    );
    console.log("ParcelFlow database seed completed");
    console.log(
      "========================================="
    );
    console.log(`Shipments inserted: ${inserted}`);
    console.log(`Shipments skipped: ${skipped}`);
    console.log(
      `Addresses inserted: ${addressesInserted}`
    );

    console.log(
      `Total shipments: ${await Shipment.countDocuments()}`
    );

    console.log(
      `Total addresses: ${await Address.countDocuments()}`
    );

    console.log(
      "========================================="
    );
  } catch (error) {
    console.error(
      "Database seeding failed:",
      error
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();