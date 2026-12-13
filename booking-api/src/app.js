const express = require("express");
const validateBooking = require("./validation");
const { createBooking, findBooking } = require("./store");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "booking-api" });
});

app.post("/bookings", (req, res) => {
  const errors = validateBooking(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ message: "Invalid booking", errors });
  }

  const booking = createBooking(req.body);
  res.status(201).json({ message: "Booking confirmed", booking });
});

app.get("/bookings/:reference", (req, res) => {
  const booking = findBooking(req.params.reference);
  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }
  res.json({ booking });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
});

module.exports = app;
