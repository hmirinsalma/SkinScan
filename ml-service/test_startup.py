"""Test rapide du démarrage Flask"""
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return jsonify({'status': 'ok', 'message': 'Flask works!'})

@app.route('/health')
def health():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    print("=" * 50)
    print("TEST FLASK - DEMARRAGE")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5000, debug=False)
