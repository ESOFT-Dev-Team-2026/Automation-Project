const SERVICE_API_URL = "http://localhost:3000/api/services";
const BOOKING_API_URL = "http://localhost:3003/bookings";

const FALLBACK_SERVICES = [
  { id: 1, name: "Reformer (Beginner)", category: "Reformer", duration: "50 mins", price: 8500 },
  { id: 2, name: "Reformer (Intermediate)", category: "Reformer", duration: "50 mins", price: 8500 },
  { id: 3, name: "Mat Pilates & Chair Flow", category: "Mat and Chair", duration: "45 mins", price: 6500 },
  { id: 4, name: "Cardio Sculpt & Core", category: "Cardio", duration: "45 mins", price: 7000 }
];

const TIME_SLOT_TO_24H = {
  "07:00 AM": "07:00",
  "09:00 AM": "09:00",
  "05:00 PM": "17:00",
  "06:30 PM": "18:30"
};

let allServices = [];
let selectedService = null;

const servicesListEl = document.getElementById("services-list");
const categoryButtons = document.querySelectorAll(".category-btn");
const bookingSectionEl = document.getElementById("booking-section");
const selectedSummaryEl = document.getElementById("selected-service-summary");
const bookingFormEl = document.getElementById("booking-form");
const cancelBookingBtn = document.getElementById("cancel-booking-btn");
const confirmationSectionEl = document.getElementById("confirmation-section");
const confirmationDetailsEl = document.getElementById("confirmation-details");
const bookAnotherBtn = document.getElementById("book-another-btn");
const bookingDateInput = document.getElementById("booking-date");

const today = new Date().toISOString().split("T")[0];
bookingDateInput.setAttribute("min", today);

async function loadServices() {
  try {
    const response = await fetch(SERVICE_API_URL);
    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    const data = await response.json();
    allServices = Array.isArray(data) ? data : data.services || FALLBACK_SERVICES;
  } catch (error) {
    console.warn("Using fallback sample services until Service API is running:", error.message);
    allServices = FALLBACK_SERVICES;
  }
  renderServices("All");
}

function renderServices(category) {
  const filtered =
    category === "All"
      ? allServices
      : allServices.filter((service) => service.category === category);

  servicesListEl.innerHTML = "";
  if (filtered.length === 0) {
    servicesListEl.innerHTML = "<p>No classes available in this category.</p>";
    return;
  }

  filtered.forEach((service) => {
    const card = document.createElement("div");
    card.className = "service-item";
    card.innerHTML = `
      <h3>${service.name}</h3>
      <p class="service-meta">Category: ${service.category} | Duration: ${service.duration}</p>
      <p class="service-price">LKR ${Number(service.price).toLocaleString()}</p>
      <button type="button" class="btn-select">Select Class</button>
    `;
    card.querySelector(".btn-select").addEventListener("click", () => openBookingForm(service));
    servicesListEl.appendChild(card);
  });
}

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    categoryButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    renderServices(button.dataset.category);
  });
});

function openBookingForm(service) {
  selectedService = service;
  selectedSummaryEl.textContent = `Selected Class: ${service.name} (${service.duration}) — LKR ${Number(service.price).toLocaleString()}`;
  confirmationSectionEl.classList.add("hidden");
  bookingSectionEl.classList.remove("hidden");
  bookingSectionEl.scrollIntoView({ behavior: "smooth" });
}

cancelBookingBtn.addEventListener("click", () => {
  bookingSectionEl.classList.add("hidden");
  bookingFormEl.reset();
  selectedService = null;
});

bookingFormEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selectedService) return;

  const date = document.getElementById("booking-date").value;
  const selectedSlot = document.getElementById("booking-time").value;
  const time = TIME_SLOT_TO_24H[selectedSlot] || selectedSlot;
  const customerName = document.getElementById("customer-name").value.trim();
  const email = document.getElementById("customer-email").value.trim();

  const bookingPayload = {
    serviceId: Number(selectedService.id),
    customerName,
    email,
    date,
    time
  };

  let bookingReference = `NFL-${Math.floor(100000 + Math.random() * 900000)}`;
  let apiMode = "Local Preview Mode (Booking API offline)";

  try {
    const response = await fetch(BOOKING_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookingPayload)
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || `HTTP error ${response.status}`);
    }

    bookingReference = result.booking?.reference || result.booking?.id || bookingReference;
    apiMode = result.message || "Confirmed via Booking API";
  } catch (error) {
    console.warn("Booking API unavailable or rejected payload; using preview mode:", error.message);
  }

  bookingSectionEl.classList.add("hidden");
  confirmationDetailsEl.innerHTML = `
    <p><strong>Reference ID:</strong> ${bookingReference}</p>
    <p><strong>Class:</strong> ${selectedService.name}</p>
    <p><strong>Date &amp; Time:</strong> ${date} at ${selectedSlot} (${time})</p>
    <p><strong>Customer:</strong> ${customerName} (${email})</p>
    <p><strong>Status:</strong> ${apiMode}</p>
  `;
  confirmationSectionEl.classList.remove("hidden");
  bookingFormEl.reset();
});

bookAnotherBtn.addEventListener("click", () => {
  confirmationSectionEl.classList.add("hidden");
  selectedService = null;
});

loadServices();