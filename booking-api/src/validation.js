function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function validateBooking(body) {
  const { serviceId, customerName, email, date, time } = body || {};
  const errors = [];

  if (!Number.isInteger(serviceId) || serviceId < 1) {
    errors.push("serviceId must be a positive whole number");
  }
  if (typeof customerName !== "string" || customerName.trim().length < 2) {
    errors.push("customerName must have at least 2 characters");
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("email must be a valid email address");
  }

  const dateOk = isRealDate(date);
  const timeOk = /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  if (!dateOk) errors.push("date must be a real date in YYYY-MM-DD format");
  if (!timeOk) errors.push("time must be in HH:MM format");

  // +05:30 = Sri Lanka time
  if (dateOk && timeOk && new Date(`${date}T${time}:00+05:30`) <= new Date()) {
    errors.push("booking must be in the future");
  }

  return errors;
}

module.exports = validateBooking;
