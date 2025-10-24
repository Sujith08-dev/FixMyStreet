let photoData = '';

// Photo upload
document.getElementById('photoInput').addEventListener('change', function() {
    const file = this.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
        photoData = e.target.result;
    };
    reader.readAsDataURL(file);
});

// Upload image to imgbb
async function uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const apiKey = 'YOUR_IMGBB_API_KEY'; // <-- Replace with your API key
    try {
        const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
            method: 'POST',
            body: formData
        });
        const data = await response.json();
        if (data.success) {
            return data.data.url;
        } else {
            throw new Error("Image upload failed");
        }
    } catch (err) {
        console.error(err);
        alert("Failed to upload image. Try again.");
        return null;
    }
}

// Gmail button with auto location + reverse geocoding
document.getElementById('gmailBtn').addEventListener('click', async function() {
    const desc = document.getElementById('descInput').value;
    const fileInput = document.getElementById('photoInput');
    const file = fileInput.files[0];

    if (!file || !desc) {
        alert("Please upload photo and enter description.");
        return;
    }

    // Upload image
    const imageUrl = await uploadImage(file);
    if (!imageUrl) return;

    // Fetch user's location
    navigator.geolocation.getCurrentPosition(async function(position) {
        const userLat = position.coords.latitude;
        const userLon = position.coords.longitude;

        // Google Maps link
        const mapsLink = `https://www.google.com/maps?q=${userLat},${userLon}`;

        // Reverse geocode for readable address using OpenStreetMap Nominatim
        let locationText = `Latitude: ${userLat.toFixed(5)}, Longitude: ${userLon.toFixed(5)}`;
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${userLat}&lon=${userLon}`);
            const data = await res.json();
            if (data && data.display_name) {
                locationText = data.display_name;
            }
        } catch(err){
            console.warn("Reverse geocoding failed:", err);
        }

        // Gmail body
        const email = "neerajgundam12@gmail.com";
        const subject = "New Civic Issue Reported";
        const body = `
A civic issue has been reported at:
Location: ${locationText}
Maps: ${mapsLink}

Description:
${desc}

Image Link: ${imageUrl}
        `;

        // Open Gmail compose in new tab
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(gmailUrl, "_blank");

        // Popup confirmation
        const popup = document.getElementById('popup');
        popup.innerHTML = `
<h3>Gmail compose opened ✅</h3>
<p>${desc}</p>
<a href="${imageUrl}" target="_blank">
  <img src="${imageUrl}" style="max-width:200px; border-radius:8px;" />
</a>
<p>Location: <a href="${mapsLink}" target="_blank">${locationText}</a></p>
        `;
        popup.style.display = "block";
        setTimeout(() => popup.style.display = "none", 5000);

        // Show map
        const map = L.map('map').setView([userLat, userLon], 15);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
        L.marker([userLat, userLon]).addTo(map)
            .bindPopup('Reported Issue')
            .openPopup();

    }, function(err){
        alert("Unable to fetch location. Make sure location access is allowed.");
        console.error(err);
    });
});
