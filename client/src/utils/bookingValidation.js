import {
  INDIAN_STATES,
  PARCEL_TYPES,
  PARCEL_SIZES,
  DELIVERY_OPTIONS,
} from "../data/booking";

const clean = (value) =>
  String(value ?? "").trim();

const isEmpty = (value) =>
  clean(value) === "";

export function validateContact(
  contact,
  prefix
) {
  const errors = {};

  if (isEmpty(contact.name)) {
    errors[`${prefix}.name`] =
      "Full name is required.";
  } else if (contact.name.length > 100) {
    errors[`${prefix}.name`] =
      "Name cannot exceed 100 characters.";
  }

  if (!/^[6-9]\d{9}$/.test(
    clean(contact.phone)
  )) {
    errors[`${prefix}.phone`] =
      "Enter a valid 10-digit mobile number.";
  }

  if (
    !isEmpty(contact.email) &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      clean(contact.email)
    )
  ) {
    errors[`${prefix}.email`] =
      "Enter a valid email address.";
  }

  if (isEmpty(contact.address)) {
    errors[`${prefix}.address`] =
      "Complete address is required.";
  } else if (contact.address.length > 300) {
    errors[`${prefix}.address`] =
      "Address cannot exceed 300 characters.";
  }

  if (isEmpty(contact.city)) {
    errors[`${prefix}.city`] =
      "City is required.";
  } else if (contact.city.length > 80) {
    errors[`${prefix}.city`] =
      "City cannot exceed 80 characters.";
  }

  if (!INDIAN_STATES.includes(
    contact.state
  )) {
    errors[`${prefix}.state`] =
      "Select a valid state or union territory.";
  }

  if (!/^[1-9]\d{5}$/.test(
    clean(contact.pincode)
  )) {
    errors[`${prefix}.pincode`] =
      "Enter a valid 6-digit PIN code.";
  }

  return errors;
}

export function validateParcel(
  parcel,
  options = {}
) {
  const errors = {};

  const supportedTypes =
    options.PARCEL_TYPES || PARCEL_TYPES;

  const supportedSizes =
    options.PARCEL_SIZES ||
    PARCEL_SIZES.map((item) => item.name);

  if (!supportedTypes.includes(parcel.type)) {
    errors["parcel.type"] =
      "Select a parcel type.";
  }

  if (!supportedSizes.includes(parcel.size)) {
    errors["parcel.size"] =
      "Select a valid parcel size.";
  }

  const weight = Number(parcel.weight);

  if (
    isEmpty(parcel.weight) ||
    !Number.isFinite(weight) ||
    weight < 0.1 ||
    weight > 50
  ) {
    errors["parcel.weight"] =
      "Weight must be between 0.1 and 50 kg.";
  }

  const dimensions = [
    "length",
    "width",
    "height",
  ];

  const hasDimensions = dimensions.some(
    (field) => Number(parcel[field]) !== 0
  );

  for (const field of dimensions) {
    const raw = parcel[field];
    const value = Number(raw || 0);

    if (
      !Number.isFinite(value) ||
      value < 0 ||
      value > 200
    ) {
      errors[`parcel.${field}`] =
        "Enter a dimension between 0 and 200 cm.";
    } else if (
      hasDimensions &&
      value <= 0
    ) {
      errors[`parcel.${field}`] =
        "Provide all three positive dimensions.";
    }
  }

  if (
    clean(parcel.description).length > 500
  ) {
    errors["parcel.description"] =
      "Description cannot exceed 500 characters.";
  }

  return errors;
}

export function validateAddresses(booking) {
  return {
    ...validateContact(
      booking.sender,
      "sender"
    ),
    ...validateContact(
      booking.receiver,
      "receiver"
    ),
  };
}

export function validateParcelStep(
  booking,
  options = {}
) {
  const errors = validateParcel(
    booking.parcel,
    options
  );

  const supportedOptions =
    options.DELIVERY_OPTIONS ||
    DELIVERY_OPTIONS.map((item) => item.name);

  if (
    !supportedOptions.includes(
      booking.deliveryOption
    )
  ) {
    errors.deliveryOption =
      "Select a valid delivery service.";
  }

  if (
    clean(booking.deliveryInstructions).length >
    500
  ) {
    errors.deliveryInstructions =
      "Instructions cannot exceed 500 characters.";
  }

  return errors;
}

export function validateBooking(
  booking,
  options = {}
) {
  return {
    ...validateAddresses(booking),
    ...validateParcelStep(booking, options),
  };
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

function normalizeContact(contact) {
  return {
    name: clean(contact.name),
    phone: clean(contact.phone),
    email: clean(contact.email).toLowerCase(),
    address: clean(contact.address),
    city: clean(contact.city),
    state: clean(contact.state),
    pincode: clean(contact.pincode),
  };
}

export function createBookingPayload(
  booking
) {
  return {
    sender: normalizeContact(
      booking.sender
    ),

    receiver: normalizeContact(
      booking.receiver
    ),

    parcel: {
      type: booking.parcel.type,
      size: booking.parcel.size,
      weight: Number(booking.parcel.weight),
      length: Number(booking.parcel.length || 0),
      width: Number(booking.parcel.width || 0),
      height: Number(booking.parcel.height || 0),
      description: clean(
        booking.parcel.description
      ),
    },

    deliveryOption:
      booking.deliveryOption,

    deliveryInstructions:
      clean(booking.deliveryInstructions),
  };
}

export function createEstimatePayload(
  booking
) {
  const payload =
    createBookingPayload(booking);

  return {
    sender: {
      city: payload.sender.city,
      state: payload.sender.state,
    },

    receiver: {
      city: payload.receiver.city,
      state: payload.receiver.state,
    },

    parcel: {
      type: payload.parcel.type,
      size: payload.parcel.size,
      weight: payload.parcel.weight,
      length: payload.parcel.length,
      width: payload.parcel.width,
      height: payload.parcel.height,
    },

    deliveryOption:
      payload.deliveryOption,
  };
}