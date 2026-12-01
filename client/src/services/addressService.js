import api from "./api";

export const addressService = {
  async getAll(signal) {
    const response = await api.get(
      "/addresses",
      { signal }
    );

    return response.data.data;
  },

  async create(payload) {
    const response = await api.post(
      "/addresses",
      payload
    );

    return response.data.data;
  },

  async update(id, payload) {
    const response = await api.put(
      `/addresses/${id}`,
      payload
    );

    return response.data.data;
  },

  async remove(id) {
    const response = await api.delete(
      `/addresses/${id}`
    );

    return response.data;
  },
};