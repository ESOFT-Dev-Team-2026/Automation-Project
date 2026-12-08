const { test, before, after } = require("node:test");
const assert = require("node:assert");
const { once } = require("node:events");
const app = require("../src/app");

let server;
let url;

const validBooking = {
  serviceId: 1,
  customerName: "Nimal Perera",
  email: "nimal@example.com",
  date: "2099-12-20",
  time: "10:00",
};

function postBooking(data) {
  return fetch(`${url}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  url = `http://localhost:${server.address().port}`;
});

after(() => {
  server.closeAllConnections();
  server.close();
});

test("creates a booking and finds it by reference", async () => {
  const res = await postBooking(validBooking);
  const { booking } = await res.json();
  assert.strictEqual(res.status, 201);
  assert.match(booking.reference, /^BK-[0-9A-F]{8}$/);

  const found = await fetch(`${url}/bookings/${booking.reference}`);
  assert.strictEqual(found.status, 200);
  assert.deepStrictEqual((await found.json()).booking, booking);
});

test("rejects an empty booking", async () => {
  const res = await postBooking({});
  assert.strictEqual(res.status, 400);
  assert.strictEqual((await res.json()).errors.length, 5);
});

test("rejects a date in the past", async () => {
  const res = await postBooking({ ...validBooking, date: "2020-01-01" });
  assert.strictEqual(res.status, 400);
});

test("rejects a date that does not exist", async () => {
  const res = await postBooking({ ...validBooking, date: "2099-02-30" });
  assert.strictEqual(res.status, 400);
});

test("returns 404 for an unknown reference", async () => {
  const res = await fetch(`${url}/bookings/BK-UNKNOWN`);
  assert.strictEqual(res.status, 404);
});
