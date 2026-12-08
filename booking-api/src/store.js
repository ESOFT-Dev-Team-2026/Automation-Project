const { randomBytes } = require("node:crypto");

// Temporary storage: data is lost when the server restarts.
const bookings = new Map();

function createBooking({ serviceId, customerName, email, date, time }) {
  const booking = {
    reference: `BK-${randomBytes(4).toString("hex").toUpperCase()}`,
    serviceId,
    customerName: customerName.trim(),
    email: email.toLowerCase(),
    date,
    time,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };
  bookings.set(booking.reference, booking);
  return booking;
}

function findBooking(reference) {
  return bookings.get(reference);
}

module.exports = { createBooking, findBooking };
