import {
  useEffect,
  useState,
} from "react";

import {
  createInitialBooking,
  createEmptyContact,
  BOOKING_DRAFT_KEY,
  BOOKING_DRAFT_VERSION,
  DELIVERY_OPTIONS,
} from "../data/booking";

import {
  readStorage,
  writeStorage,
  removeStorage,
} from "../utils/storage";

import {
  validateAddresses,
  validateParcelStep,
  hasErrors,
} from "../utils/bookingValidation";

function getInitialState(preferredService) {
  const initial = createInitialBooking();

  const draft = readStorage(
    BOOKING_DRAFT_KEY,
    null
  );

  if (
    draft?.version === BOOKING_DRAFT_VERSION &&
    draft.parcel &&
    typeof draft.parcel === "object"
  ) {
    const safeFields = [
      "type",
      "size",
      "weight",
      "length",
      "width",
      "height",
    ];

    for (const field of safeFields) {
      const value = draft.parcel[field];

      if (
        typeof value === "string" ||
        typeof value === "number"
      ) {
        initial.parcel[field] = value;
      }
    }

    if (
      DELIVERY_OPTIONS.some(
        (item) =>
          item.name === draft.deliveryOption
      )
    ) {
      initial.deliveryOption =
        draft.deliveryOption;
    }
  }

  if (
    DELIVERY_OPTIONS.some(
      (item) => item.name === preferredService
    )
  ) {
    initial.deliveryOption =
      preferredService;
  }

  return initial;
}

export default function useBooking(
  preferredService,
  constants = {}
) {
  const [booking, setBooking] = useState(
    () => getInitialState(preferredService)
  );

  const [step, setStep] = useState(1);

  const [errors, setErrors] = useState({});

  const [draftEnabled, setDraftEnabled] =
    useState(true);

  useEffect(() => {
    if (!draftEnabled) {
      return;
    }

    const {
      type,
      size,
      weight,
      length,
      width,
      height,
    } = booking.parcel;

    writeStorage(
      BOOKING_DRAFT_KEY,
      {
        version: BOOKING_DRAFT_VERSION,

        parcel: {
          type,
          size,
          weight,
          length,
          width,
          height,
        },

        deliveryOption:
          booking.deliveryOption,
      }
    );
  }, [
    booking.parcel,
    booking.deliveryOption,
    draftEnabled,
  ]);

  function clearFieldError(path) {
    setErrors((previous) => {
      const updated = { ...previous };
      delete updated[path];
      return updated;
    });
  }

  function updateContact(
    section,
    field,
    value
  ) {
    setBooking((previous) => ({
      ...previous,

      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));

    clearFieldError(`${section}.${field}`);
  }

  function updateParcel(field, value) {
    setBooking((previous) => ({
      ...previous,

      parcel: {
        ...previous.parcel,
        [field]: value,
      },
    }));

    clearFieldError(`parcel.${field}`);
  }

  function updateParcelFields(fields) {
    setBooking((previous) => ({
      ...previous,

      parcel: {
        ...previous.parcel,
        ...fields,
      },
    }));

    setErrors((previous) => {
      const updated = { ...previous };

      for (const field of Object.keys(fields)) {
        delete updated[`parcel.${field}`];
      }

      return updated;
    });
  }

  function updateDeliveryOption(value) {
    setBooking((previous) => ({
      ...previous,
      deliveryOption: value,
    }));

    clearFieldError("deliveryOption");
  }

  function updateInstructions(value) {
    setBooking((previous) => ({
      ...previous,
      deliveryInstructions: value,
    }));

    clearFieldError(
      "deliveryInstructions"
    );
  }

  function applyAddress(section, address) {
    const contact = createEmptyContact();

    for (const field of Object.keys(contact)) {
      contact[field] = String(
        address[field] ?? ""
      );
    }

    setBooking((previous) => ({
      ...previous,
      [section]: contact,
    }));

    setErrors((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(
          ([key]) =>
            !key.startsWith(`${section}.`)
        )
      )
    );
  }

  function nextStep() {
    const validationErrors =
      step === 1
        ? validateAddresses(booking)
        : validateParcelStep(
            booking,
            constants
          );

    setErrors(validationErrors);

    if (hasErrors(validationErrors)) {
      return false;
    }

    setStep((previous) =>
      Math.min(previous + 1, 3)
    );

    return true;
  }

  function goToStep(value) {
    setStep(
      Math.max(1, Math.min(value, 3))
    );

    setErrors({});
  }

  function finishBooking() {
    setDraftEnabled(false);

    removeStorage(BOOKING_DRAFT_KEY);
  }

  function resetBooking() {
    setBooking(createInitialBooking());

    setErrors({});
    setStep(1);

    removeStorage(BOOKING_DRAFT_KEY);

    setDraftEnabled(true);
  }

  return {
    booking,
    step,
    errors,
    setErrors,

    updateContact,
    updateParcel,
    updateParcelFields,
    updateDeliveryOption,
    updateInstructions,

    applyAddress,
    nextStep,
    goToStep,

    resetBooking,
    finishBooking,
  };
}