// Import the tracing config FIRST so it loads before any code runs
import "./tracing.js";

const API_URL = "http://localhost:8080/api/products";
const output = document.getElementById("output");

// Helper to log to screen
function log(msg) {
  output.textContent = msg + "\n" + output.textContent;
}

// 1. Button: Get All Products
document.getElementById("btn-get").addEventListener("click", () => {
  log("Sending READ request...");

  // The 'fetch' is automatically traced by OpenTelemetry!
  fetch(API_URL, {
    method: "GET",
    headers: { "X-User-ID": "Web_User_1" }, // Simulating a user
  })
    .then((res) => res.json())
    .then((data) => log(`Success! Loaded ${data.length} products.`))
    .catch((err) => log("Error: " + err));
});

// 2. Button: Add Product
document.getElementById("btn-add").addEventListener("click", () => {
  log("Sending WRITE request...");

  const newProduct = {
    id: "WEB_" + Math.floor(Math.random() * 10000),
    name: "Web Product",
    price: 99.99,
    expirationDate: "2025-12-31",
  };

  fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-User-ID": "Web_User_1",
    },
    body: JSON.stringify(newProduct),
  })
    .then((res) => {
      if (res.ok) log("Success! Product added.");
      else log("Error: " + res.statusText);
    })
    .catch((err) => log("Error: " + err));
});
