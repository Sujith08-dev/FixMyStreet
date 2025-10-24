from flask import Flask, jsonify, request, send_from_directory
import requests
import os
from werkzeug.utils import secure_filename
from datetime import datetime

# ✅ Initialize Flask App FIRST
app = Flask(__name__, static_folder="../frontend", static_url_path="")
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(UPLOAD_DIR, exist_ok=True)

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

# 📤 Local image upload endpoint (avoids external API issues)
@app.route('/api/upload', methods=['POST'])
def api_upload():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        f = request.files['image']
        if f.filename == '':
            return jsonify({'error': 'Empty filename'}), 400
        filename = secure_filename(f.filename)
        # make unique filename
        ts = datetime.utcnow().strftime('%Y%m%d%H%M%S%f')
        name, ext = os.path.splitext(filename)
        save_name = f"{name}_{ts}{ext or '.jpg'}"
        save_path = os.path.join(UPLOAD_DIR, save_name)
        f.save(save_path)
        # serve via a static route
        file_url = f"/uploads/{save_name}"
        return jsonify({'success': True, 'url': file_url})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# Serve uploaded files
@app.route('/uploads/<path:filename>')
def serve_upload(filename):
    return send_from_directory(UPLOAD_DIR, filename)

# ---------- MAIN ----------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
