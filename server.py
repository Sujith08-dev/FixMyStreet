from flask import Flask, jsonify, request, send_from_directory
import requests
import os

# ✅ Initialize Flask App FIRST
app = Flask(__name__, static_folder="../frontend", static_url_path="")

# ---------- ROUTES ----------

# 🏠 Serve the frontend (index.html)
@app.route("/")
def home():
    return send_from_directory(app.static_folder, "index.html")

# 🌍 Get approximate location via IP
@app.route("/get_location", methods=["GET"])
def get_location():
    try:
        ip = request.remote_addr
        response = requests.get(f"https://ipapi.co/{ip}/json/")
        data = response.json()

        return jsonify({
            "ip": ip,
            "city": data.get("city"),
            "region": data.get("region"),
            "country": data.get("country_name"),
            "latitude": data.get("latitude"),
            "longitude": data.get("longitude")
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# 🗂 Serve static frontend files (CSS, JS, images)
@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(app.static_folder, path)

# ---------- MAIN ----------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
