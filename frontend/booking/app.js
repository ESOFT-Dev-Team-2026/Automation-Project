const SERVICE_API_URL = "http://localhost:3000/api/services";
const BOOKING_API_URL = "http://localhost:3000/api/bookings";

// Fallback sample services used when Member 03's Service API is not running locally
const FALLBACK_SERVICES = [
  {
    id: "srv-1",
    name: "Reformer (Beginner)",
    category: "Reformer",
    duration: "50 mins",
    price: 8500
  },
  {
    id: "srv-2",
    name: "Reformer (Intermediate)",
    category: "Reformer",
    duration: "50 mins",
    price: 8500
  },
  {
    id: "srv-3",
    name: "Mat Pilates & Chair Flow",
    category: "Mat and Chair",
    duration: "45 mins",
    price: 6500
  },
  {
    id: "srv-4",
    name: "Cardio Sculpt & Core",
    category: "Cardio",
    duration: "45 mins",
    price: 7000
  }
];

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

// Prevent selecting past dates
const today = new Date().toISOString().split("T")[0];
bookingDateInput.setAttribute("min", today);

// Load services from Member 03's Service API
async function loadServices() {
  try {
    const response = await fetch(SERVICE_API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    const data = await response.json();
    allServices = Array.isArray(data) ? data : data.services || FALLBACK_SERVICES;
  } catch (error) {
    console.warn("Using fallback sample services until Service API is running:", error.message);
    allServices = FALLBACK_SERVICES;
  }

  renderServices("All");
}

// Render filtered service cards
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

    card.querySelector(".btn-select").addEventListener("click", () => {
      openBookingForm(service);
    });

    servicesListEl.appendChild(card);
  });
}

// Category filter button clicks
categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    categoryButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    renderServices(button.dataset.category);
  });
});

// Show booking form for chosen class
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

// Submit booking payload to Member 04's Booking API
bookingFormEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selectedService) return;

  const bookingPayload = {
    serviceId: selectedService.id,
    serviceName: selectedService.name,
    date: document.getElementById("booking-date").value,
    timeSlot: document.getElementById("booking-time").value,
    customerName: document.getElementById("customer-name").value.trim(),
    customerEmail: document.getElementById("customer-email").value.trim()
  };

  let bookingReference = `NFL-${Math.floor(100000 + Math.random() * 900000)}`;
  let apiMode = "Local Preview Mode (Booking API offline)";

  try {
    const response = await fetch(BOOKING_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookingPayload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const result = await response.json();
    bookingReference = result.bookingId || result.id || bookingReference;
    apiMode = "Confirmed via Booking API";
  } catch (error) {
    console.warn("Booking API offline; displaying local confirmation preview:", error.message);
  }

  bookingSectionEl.classList.add("hidden");
  confirmationDetailsEl.innerHTML = `
    <p><strong>Reference ID:</strong> ${bookingReference}</p>
    <p><strong>Class:</strong> ${bookingPayload.serviceName}</p>
    <p><strong>Date &amp; Time:</strong> ${bookingPayload.date} at ${bookingPayload.timeSlot}</p>
    <p><strong>Customer:</strong> ${bookingPayload.customerName} (${bookingPayload.customerEmail})</p>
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