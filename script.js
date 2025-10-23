// --- Initialize Map ---
let map = L.map("map").setView([17.385, 78.4867], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors",
}).addTo(map);

let userMarker = null;

// --- Detect My Location ---
document.getElementById("detect-location").addEventListener("click", () => {
  const status = document.getElementById("loc-status");

  if (!navigator.geolocation) {
    status.textContent = "❌ Geolocation not supported";
    return;
  }

  status.textContent = "📡 Detecting...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(4);
      const lon = pos.coords.longitude.toFixed(4);

      document.getElementById("latitude").value = lat;
      document.getElementById("longitude").value = lon;
      status.textContent = `📍 ${lat}, ${lon}`;

      if (userMarker) map.removeLayer(userMarker);
      userMarker = L.marker([lat, lon]).addTo(map).bindPopup("Your Location").openPopup();
      map.setView([lat, lon], 16);
    },
    (err) => {
      status.textContent = "⚠️ Location access denied or unavailable.";
      console.error("Location Error:", err);
    }
  );
});

// --- Show photo preview ---
document.getElementById("photo-input").addEventListener("change", (event) => {
  const file = event.target.files[0];
  const preview = document.getElementById("photo-preview");
  const wrap = document.getElementById("preview-wrap");

  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.src = e.target.result;
      wrap.hidden = false;
    };
    reader.readAsDataURL(file);
  } else {
    wrap.hidden = true;
  }
});

// --- Send Report ---
document.getElementById("send-report").addEventListener("click", async () => {
  const desc = document.getElementById("description").value.trim();
  const lat = document.getElementById("latitude").value;
  const lon = document.getElementById("longitude").value;

  if (!desc || !lat || !lon) {
    alert("Please enter a description and detect your location first!");
    return;
  }

  const photoFile = document.getElementById("photo-input").files[0];
  const formData = new FormData();
  formData.append("description", desc);
  formData.append("latitude", lat);
  formData.append("longitude", lon);
  if (photoFile) formData.append("attachment", photoFile);

  try {
    await emailjs.send("service_e2xycl9", "template_fdn2aiq", {
      description: desc,
      latitude: lat,
      longitude: lon,
    });

    // --- Save local pin ---
    const pin = { lat, lon, desc };
    let pins = JSON.parse(localStorage.getItem("pins") || "[]");
    pins.push(pin);
    localStorage.setItem("pins", JSON.stringify(pins));
    renderPins();

    window.showPopup(); // show success popup
  } catch (err) {
    console.error("EmailJS Error:", err);
    alert("❌ Failed to send report. Check console.");
  }
});

// --- Reset Form ---
document.getElementById("reset-btn").addEventListener("click", () => {
  document.getElementById("loc-status").textContent = "No location";
  document.getElementById("preview-wrap").hidden = true;
});

// --- Render all saved pins ---
function renderPins() {
  const pins = JSON.parse(localStorage.getItem("pins") || "[]");
  pins.forEach((p) => {
    L.marker([p.lat, p.lon])
      .addTo(map)
      .bindPopup(`<b>Reported Issue:</b><br>${p.desc}`);
  });
}

// --- On Load ---
renderPins();
