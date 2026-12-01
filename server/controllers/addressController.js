const Address = require("../models/Address");

const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const allowedFields = [
  "label",
  "name",
  "phone",
  "email",
  "address",
  "city",
  "state",
  "pincode",
  "type",
  "instructions",
  "isDefault",
];

const selectAddressFields = (body) => {
  const result = {};

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        body,
        field
      )
    ) {
      result[field] = body[field];
    }
  }

  return result;
};

// GET /api/addresses
const getAddresses = asyncHandler(
  async (req, res) => {
    const addresses = await Address.find()
      .sort({
        isDefault: -1,
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses,
    });
  }
);

// POST /api/addresses
const createAddress = asyncHandler(
  async (req, res) => {
    const address = await Address.create(
      selectAddressFields(req.body)
    );

    if (address.isDefault) {
      await Address.updateMany(
        {
          _id: { $ne: address._id },
          isDefault: true,
        },
        {
          $set: { isDefault: false },
        }
      );
    }

    res.status(201).json({
      success: true,
      message: "Address saved successfully",
      data: address,
    });
  }
);

// PUT /api/addresses/:id
const updateAddress = asyncHandler(
  async (req, res) => {
    const address = await Address.findById(
      req.params.id
    );

    if (!address) {
      throw new AppError(
        "Address not found",
        404
      );
    }

    Object.assign(
      address,
      selectAddressFields(req.body)
    );

    await address.save();

    if (address.isDefault) {
      await Address.updateMany(
        {
          _id: { $ne: address._id },
          isDefault: true,
        },
        {
          $set: { isDefault: false },
        }
      );
    }

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: address,
    });
  }
);

// DELETE /api/addresses/:id
const deleteAddress = asyncHandler(
  async (req, res) => {
    const address = await Address.findByIdAndDelete(
      req.params.id
    );

    if (!address) {
      throw new AppError(
        "Address not found",
        404
      );
    }

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  }
);

module.exports = {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};