import psycopg2

DB_CONFIG = {
	"host":"localhost",
	"database": "newsdb",
	"user": "newsuser",
	"password": "newspass",
	"port":5432
}

def get_connection():
	return psycopg2.connect(**DB_CONFIG)

def create_table():
	conn = get_connection()
	cursor = conn.cursor()

	cursor.execute("""
		CREATE TABLE IF NOT EXISTS articles (
			id SERIAL PRIMARY KEY,
			title TEXT NOT NULL,
			author TEXT,
			source TEXT,
			description TEXT,
			url TEXT UNIQUE,
			content TEXT,
			published_at TIMESTAMP,
			created_at TIMESTAMP DEFAULT NOW()
		)
	""")

	conn.commit()
	cursor.close()
	conn.close()
	print("Table created successfully")

if __name__== "__main__":
	create_table()
