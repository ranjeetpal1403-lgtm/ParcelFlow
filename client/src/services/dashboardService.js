import api from "./api";

export const dashboardService = {
  async getDashboard(signal) {
    const response = await api.get(
      "/dashboard",
      { signal }
    );

    return response.data.data;
  },

  async getHealth(signal) {
    const response = await api.get(
      "/health",
      { signal }
    );

    return response.data;
  },

  async getConstants() {
    const response = await api.get(
      "/constants"
    );

    return response.data.data;
  },
};