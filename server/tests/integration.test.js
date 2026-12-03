const test = require("node:test");

const assert = require("node:assert/strict");

const BASE_URL =
  process.env.TEST_API_URL ||
  "http://localhost:5000/api";

const TEST_TOKEN =
  process.env.TEST_API_TOKEN || "";

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(TEST_TOKEN
      ? {
          Authorization: `Bearer ${TEST_TOKEN}`,
        }
      : {}),
    ...options.headers,
  };

  const response = await fetch(
    `${BASE_URL}${path}`,
    {
      ...options,
      headers,
      signal: AbortSignal.timeout(15000),
    }
  );

  const body = await response.json();

  return {
    status: response.status,
    body,
  };
}

test("backend health check", async () => {
  const result = await request("/health");

  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);
  assert.equal(result.body.database, "connected");
});

test("application constants are available", async () => {
  const result = await request("/constants");

  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);
  assert.ok(result.body.data);
});

test("shipment directory is available", async () => {
  const result = await request(
    "/shipments?page=1&limit=10"
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);
  assert.ok(Array.isArray(result.body.data));
});

test("shipment status filter works", async () => {
  const result = await request(
    "/shipments?status=Delivered&limit=50"
  );

  assert.equal(result.status, 200);

  assert.ok(
    result.body.data.every(
      (item) => item.status === "Delivered"
    )
  );
});

test("demo shipment tracking works", async () => {
  const result = await request(
    "/shipments/track/PF-DEMO-1004"
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.success, true);

  assert.equal(
    result.body.data.trackingNumber,
    "PF-DEMO-1004"
  );

  assert.ok(
    Array.isArray(
      result.body.data.trackingHistory
    )
  );
});

test("tracking response excludes private contact fields", async () => {
  const result = await request(
    "/shipments/track/PF-DEMO-1004"
  );

  assert.equal(result.status, 200);

  for (const person of [
    result.body.data.sender,
    result.body.data.receiver,
  ]) {
    assert.ok(person);

    assert.equal(person.name, undefined);
    assert.equal(person.phone, undefined);
    assert.equal(person.email, undefined);
    assert.equal(person.address, undefined);
  }
});

test("unknown tracking number returns 404", async () => {
  const result = await request(
    "/shipments/track/PF-NONEXISTENT-TEST"
  );

  assert.equal(result.status, 404);
  assert.equal(result.body.success, false);
});

test("shipping estimation returns correct price", async () => {
  const result = await request(
    "/shipments/estimate",
    {
      method: "POST",

      body: JSON.stringify({
        sender: {
          city: "Jaipur",
          state: "Rajasthan",
        },

        receiver: {
          city: "Udaipur",
          state: "Rajasthan",
        },

        parcel: {
          type: "Books",
          size: "Medium",
          weight: 2,
          length: 20,
          width: 15,
          height: 10,
        },

        deliveryOption: "Express",
      }),
    }
  );

  assert.equal(result.status, 200);
  assert.equal(result.body.data.total, 255);
});

test("invalid booking data is rejected", async () => {
  const result = await request(
    "/shipments",
    {
      method: "POST",
      body: JSON.stringify({}),
    }
  );

  assert.equal(result.status, 400);
  assert.equal(result.body.success, false);
});

test("address book is available", async () => {
  const result = await request("/addresses");

  assert.equal(result.status, 200);
  assert.ok(Array.isArray(result.body.data));
});

test("dashboard statistics are available", async () => {
  const result = await request("/dashboard");

  assert.equal(result.status, 200);
  assert.ok(result.body.data.stats);
});

test("shipping intelligence API works", async () => {
  const result = await request(
    "/shipping-insights?range=all"
  );

  assert.equal(result.status, 200);
  assert.ok(result.body.data.summary);

  assert.ok(
    Array.isArray(
      result.body.data.recommendations
    )
  );
});

test("analytics status counts match total shipments", async () => {
  const result = await request(
    "/shipping-insights?range=all"
  );

  assert.equal(result.status, 200);

  const data = result.body.data;

  const total = data.statuses.reduce(
    (sum, item) => sum + item.count,
    0
  );

  assert.equal(
    total,
    data.summary.totalShipments
  );
});

test("invalid analytics range is rejected", async () => {
  const result = await request(
    "/shipping-insights?range=invalid"
  );

  assert.equal(result.status, 400);
});

test("unknown API route returns 404", async () => {
  const result = await request(
    "/unknown-test-endpoint"
  );

  assert.equal(result.status, 404);
});