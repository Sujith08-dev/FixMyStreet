let photoData = '';
let userLat = null;
let userLon = null;

// Photo upload
document.getElementById('photoInput').addEventListener('change', function() {
    const file = this.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
        photoData = e.target.result;
    };
    reader.readAsDataURL(file);
});

// Detect location
document.getElementById('locBtn').addEventListener('click', function() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function(position) {
            userLat = position.coords.latitude;
            userLon = position.coords.longitude;
            document.getElementById('locationText').innerText = 
                `Location: ${userLat.toFixed(5)}, ${userLon.toFixed(5)}`;

            // Initialize map
            const map = L.map('map').setView([userLat, userLon], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
            L.marker([userLat, userLon]).addTo(map)
                .bindPopup('Reported Issue')
                .openPopup();
        }, function() {
            alert("Unable to detect location.");
        });
    } else {
        alert("Geolocation not supported.");
    }
});

// Gmail compose button
document.getElementById('gmailBtn').addEventListener('click', function() {
    const desc = document.getElementById('descInput').value;
    if (!photoData || !userLat || !userLon || !desc) {
        alert("Please upload photo, detect location, and enter description.");
        return;
    }

    const email = "neerajgundam12@gmail.com"; // Replace with actual recipient
    const subject = "New Civic Issue Reported";

    const body = `
A civic issue has been reported at:
Latitude: ${userLat.toFixed(5)}
Longitude: ${userLon.toFixed(5)}

Description:
${desc}

Image (Base64):
${photoData}
    `;

    // Open Gmail compose in a new tab
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank");

    // Optional popup confirmation
    const popup = document.getElementById('popup');
    popup.innerHTML = `<h3>Gmail compose opened ✅</h3><p>${desc}</p><img src="${photoData}" />`;
    popup.style.display = "block";
    setTimeout(() => popup.style.display = "none", 5000);
});
