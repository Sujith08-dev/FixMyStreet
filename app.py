from flask import Flask, jsonify, request, send_from_directory
import requests

app = Flask(__name__, static_url_path='', static_folder='.')

# API to detect location
@app.route('/get_location', methods=['GET'])
def get_location():
    try:
        ip = request.remote_addr
        response = requests.get(f'https://ipapi.co/{ip}/json/')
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


# Serve your HTML file (index.html)
@app.route('/')
def serve_index():
    return send_from_directory('.', 'index.html')


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
