from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.security import generate_password_hash
from db import get_db_connection
import os

app = Flask(__name__)
CORS(app)

SONG_FOLDER = "songs"

# Ensure songs directory exists
os.makedirs(SONG_FOLDER, exist_ok=True)


# ================= HOME =================
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "OK",
        "message": "Music Player Backend Running"
    })


# ================= SONGS =================
@app.route("/api/songs", methods=["GET"])
def get_songs():
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT song_id, title, artist, filename FROM songs")
    songs = cursor.fetchall()

    cursor.close()
    conn.close()
    return jsonify(songs)


@app.route("/api/songs", methods=["POST"])
def add_song():
    data = request.get_json()

    title = data.get("title")
    artist = data.get("artist")
    filename = data.get("filename")

    if not all([title, artist, filename]):
        return jsonify({"error": "All fields are required"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO songs (title, artist, filename) VALUES (%s, %s, %s)",
        (title, artist, filename)
    )
    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"message": "Song added successfully"}), 201


# ================= USERS =================
@app.route("/api/users", methods=["POST"])
def add_user():
    data = request.get_json()

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not all([username, email, password]):
        return jsonify({"error": "All fields are required"}), 400

    hashed_password = generate_password_hash(password)

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = conn.cursor()

    # Check duplicate user
    cursor.execute("SELECT user_id FROM users WHERE email = %s", (email,))
    if cursor.fetchone():
        cursor.close()
        conn.close()
        return jsonify({"error": "User already exists"}), 409

    cursor.execute(
        "INSERT INTO users (username, email, password) VALUES (%s, %s, %s)",
        (username, email, hashed_password)
    )
    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"message": "User registered successfully"}), 201


@app.route("/api/users", methods=["GET"])
def get_users():
    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT user_id, username, email FROM users")
    users = cursor.fetchall()

    cursor.close()
    conn.close()

    return jsonify(users)


# ================= AUDIO FILE SERVING =================
@app.route("/songs/<filename>", methods=["GET"])
def serve_song(filename):
    return send_from_directory(SONG_FOLDER, filename)


# ================= RUN =================
if __name__ == "__main__":
    app.run(debug=True)
