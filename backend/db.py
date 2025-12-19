import mysql.connector
from mysql.connector import Error

# ================= DATABASE CONFIG =================
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "Mymac2024",      # Change if needed
    "database": "music_playlist",
    "charset": "utf8mb4",
    "connection_timeout": 5
}


# ================= CONNECTION FUNCTION =================
def get_db_connection():
    """
    Creates and returns a MySQL database connection.
    Returns None if connection fails.
    """
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        if conn.is_connected():
            return conn
    except Error as e:
        print("❌ Database connection error:", e)

    return None
