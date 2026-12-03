import api from "./api";

export const shippingInsightsService = {
  async getInsights(
    range = "all",
    signal
  ) {
    const response = await api.get(
      "/shipping-insights",
      {
        params: {
          range,
        },

        signal,
      }
    );

    return response.data.data;
  },
};