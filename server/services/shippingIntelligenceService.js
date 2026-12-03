function createRecommendation({
  id,
  category,
  severity,
  title,
  description,
  recommendation,
  evidence,
}) {
  return {
    id,
    category,
    severity,
    title,
    description,
    recommendation,
    evidence,
  };
}

function generateRecommendations(analytics) {
  const {
    summary,
    routes,
    services,
    volume,
  } = analytics;

  const recommendations = [];

  if (summary.totalShipments === 0) {
    return [
      createRecommendation({
        id: "no-data",

        category: "Data availability",

        severity: "info",

        title: "No shipment records available",

        description:
          "There are no bookings in the selected period.",

        recommendation:
          "Choose a different date range or create demonstration shipments before analysing shipping behaviour.",

        evidence: "0 selected shipments",
      }),
    ];
  }

  if (summary.totalShipments < 5) {
    recommendations.push(
      createRecommendation({
        id: "limited-data",

        category: "Data quality",

        severity: "info",

        title: "Limited historical data",

        description:
          "The selected period contains a small number of shipments.",

        recommendation:
          "Collect more shipment records before making broad operational conclusions.",

        evidence:
          `${summary.totalShipments} shipments analysed`,
      })
    );
  }

  const popularRoute = routes[0];

  if (
    popularRoute &&
    popularRoute.count >= 2
  ) {
    const tiedRoutes = routes.filter(
      (item) =>
        item.count === popularRoute.count
    );

    const routeLabel = tiedRoutes
      .map((item) => item.route)
      .join(", ");

    recommendations.push(
      createRecommendation({
        id: "popular-route",

        category: "Route intelligence",

        severity: "info",

        title:
          tiedRoutes.length > 1
            ? "Frequently used shipping routes"
            : "Popular shipping route",

        description:
          `${routeLabel} ${
            tiedRoutes.length > 1
              ? "are tied as the most frequently used routes."
              : "is the most frequently used route."
          }`,

        recommendation:
          "Consider prioritising shipment planning and operational capacity for frequently used routes.",

        evidence:
          `${popularRoute.count} bookings per leading route`,
      })
    );
  }

  const riskRoutes = routes
    .filter(
      (item) =>
        item.count >= 3 &&
        item.historicalDelays >= 2 &&
        item.historicalDelayRate >= 30
    )
    .sort(
      (a, b) =>
        b.historicalDelayRate -
          a.historicalDelayRate ||
        b.historicalDelays -
          a.historicalDelays
    );

  riskRoutes.slice(0, 3).forEach(
    (route, index) => {
      recommendations.push(
        createRecommendation({
          id: `route-risk-${index}`,

          category: "Delay intelligence",

          severity: "warning",

          title: "Recurring route delays",

          description:
            `${route.route} has recorded delivery delays in ${route.historicalDelays} of ${route.count} shipments.`,

          recommendation:
            "Review recorded exception reasons and transportation processes before increasing capacity on this route.",

          evidence:
            `${route.historicalDelayRate}% historical delay rate`,
        })
      );
    }
  );

  const preferredService = [...services]
    .sort(
      (a, b) => b.count - a.count
    )[0];

  if (
    summary.totalShipments >= 5 &&
    preferredService &&
    preferredService.share >= 40
  ) {
    const leaders = services.filter(
      (item) =>
        item.count === preferredService.count
    );

    const labels = leaders
      .map((item) => item.service)
      .join(" and ");

    recommendations.push(
      createRecommendation({
        id: "service-preference",

        category: "Customer behaviour",

        severity: "info",

        title: "Delivery service preference",

        description:
          `${labels} ${
            leaders.length > 1
              ? "are jointly the most selected services."
              : "is the most selected delivery service."
          }`,

        recommendation:
          "Maintain appropriate service capacity based on observed customer booking preferences.",

        evidence:
          `${preferredService.count} bookings per leading service`,
      })
    );
  }

  if (
    summary.totalShipments >= 5 &&
    volume.peakWeekday?.count >= 2
  ) {
    const peak = volume.peakWeekday;

    const tiedDays = volume.weekdayVolume
      .filter(
        (item) => item.count === peak.count
      )
      .map((item) => item.day);

    recommendations.push(
      createRecommendation({
        id: "peak-demand",

        category: "Shipment volume",

        severity: "info",

        title: "Observed booking concentration",

        description:
          `${tiedDays.join(", ")} recorded the highest booking count by weekday in the selected data.`,

        recommendation:
          "Monitor booking volumes on these weekdays and compare across longer periods before adjusting staffing.",

        evidence:
          `${peak.count} bookings per leading weekday`,
      })
    );
  }

  if (
    summary.comparableDeliveries >= 3 &&
    summary.onTimeDeliveryRate < 80
  ) {
    recommendations.push(
      createRecommendation({
        id: "delivery-performance",

        category: "Delivery performance",

        severity: "warning",

        title: "On-time delivery needs attention",

        description:
          `Only ${summary.onTimeDeliveryRate}% of comparable completed shipments arrived within their original estimate.`,

        recommendation:
          "Review the original delivery windows and historical exceptions to identify improvement opportunities.",

        evidence:
          `${summary.lateDeliveries} late deliveries out of ${summary.comparableDeliveries}`,
      })
    );
  }

  if (
    summary.comparableDeliveries >= 3 &&
    summary.onTimeDeliveryRate >= 90
  ) {
    recommendations.push(
      createRecommendation({
        id: "positive-performance",

        category: "Delivery performance",

        severity: "success",

        title: "Strong on-time delivery performance",

        description:
          `${summary.onTimeDeliveryRate}% of comparable completed shipments arrived within their original estimate.`,

        recommendation:
          "Continue monitoring delivery performance and maintain effective operational practices.",

        evidence:
          `${summary.onTimeDeliveries} on-time deliveries out of ${summary.comparableDeliveries}`,
      })
    );
  }

  if (summary.overdueShipments > 0) {
    recommendations.push(
      createRecommendation({
        id: "overdue-shipments",

        category: "Operational monitoring",

        severity: "warning",

        title: "Overdue shipments require review",

        description:
          `${summary.overdueShipments} active shipment(s) have passed their current estimated delivery time.`,

        recommendation:
          "Open Delivery Operations and review the overdue shipments, latest checkpoints and delivery estimates.",

        evidence:
          `${summary.overdueShipments} overdue active shipments`,
      })
    );
  }

  if (
    summary.actualDurationSampleSize > 0 &&
    analytics.deliveryTimes
      .averageDifferenceDays !== null
  ) {
    const difference =
      analytics.deliveryTimes
        .averageDifferenceDays;

    recommendations.push(
      createRecommendation({
        id: "delivery-time-pattern",

        category: "Delivery time",

        severity:
          difference > 1
            ? "warning"
            : "info",

        title: "Delivery duration comparison",

        description:
          difference > 0
            ? `Comparable deliveries took an average of ${difference} days longer than originally estimated.`
            : difference < 0
              ? `Comparable deliveries arrived an average of ${Math.abs(difference)} days earlier than originally estimated.`
              : "Comparable deliveries matched their original estimated durations on average.",

        recommendation:
          "Use completed shipment durations to evaluate whether existing delivery estimates are appropriate.",

        evidence:
          `${analytics.deliveryTimes.comparableSampleSize} comparable delivery records`,
      })
    );
  }

  if (!recommendations.length) {
    recommendations.push(
      createRecommendation({
        id: "monitoring",

        category: "General intelligence",

        severity: "info",

        title: "Continue monitoring shipping behaviour",

        description:
          "The selected data has not triggered a specific operational recommendation.",

        recommendation:
          "Continue recording shipment activity and review the analytics periodically.",

        evidence:
          `${summary.totalShipments} shipments analysed`,
      })
    );
  }

  const priorities = {
    warning: 0,
    success: 1,
    info: 2,
  };

  return recommendations.sort(
    (a, b) =>
      priorities[a.severity] -
      priorities[b.severity]
  );
}

module.exports = {
  generateRecommendations,
};