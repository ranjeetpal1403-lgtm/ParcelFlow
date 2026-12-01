import api from "./api";

export const shipmentService = {
  async getAll(params = {}, signal) {
    const response = await api.get(
      "/shipments",
      {
        params,
        signal,
      }
    );

    return response.data;
  },

  async getById(id) {
    const response = await api.get(
      `/shipments/${id}`
    );

    return response.data;
  },

  async track(trackingNumber, signal) {
    const number = encodeURIComponent(
      trackingNumber.trim().toUpperCase()
    );

    const response = await api.get(
      `/shipments/track/${number}`,
      { signal }
    );

    return response.data.data;
  },

  async estimate(payload, signal) {
    const response = await api.post(
      "/shipments/estimate",
      payload,
      { signal }
    );

    return response.data.data;
  },

  async create(payload) {
    const response = await api.post(
      "/shipments",
      payload
    );

    return response.data.data;
  },

  async updateStatus(id, payload) {
    const response = await api.patch(
      `/shipments/${id}/status`,
      payload
    );

    return response.data;
  },

  async updateInstructions(
    id,
    deliveryInstructions
  ) {
    const response = await api.patch(
      `/shipments/${id}/instructions`,
      { deliveryInstructions }
    );

    return response.data.data;
  },
};