import sqlite3

def create_db():
    conn = sqlite3.connect("learning.db")
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS quiz_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            score INTEGER,
            total INTEGER,
            topic TEXT
        )
    """)

    conn.commit()
    conn.close()

if __name__ == "__main__":
    create_db()
