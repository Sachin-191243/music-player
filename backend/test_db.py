from db import get_db_connection

def test_database_connection():
    print("🔍 Testing database connection...")

    conn = get_db_connection()

    if conn is None:
        print("❌ Database connection FAILED")
        return

    try:
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        result = cursor.fetchone()

        if result:
            print("✅ Database connected and query executed successfully")
        else:
            print("⚠️ Database connected but query failed")

        cursor.close()

    except Exception as e:
        print("❌ Error during DB test:", e)

    finally:
        conn.close()
        print("🔒 Connection closed")

if __name__ == "__main__":
    test_database_connection()
