import psycopg2
from database import get_connection

def insert_articles(cleaned_articles):
	conn = get_connection()
	cursor = conn.cursor()

	inserted = 0
	skipped = 0

	for article in cleaned_articles:
		try:
			cursor.execute("""
					INSERT INTO articles (title, author, source, description, url, content, published_at)
					VALUES (%s,%s,%s,%s,%s,%s,%s)
					ON CONFLICT (url) DO NOTHING
			""", (
				article["title"],
				article["author"],
				article["source"],
				article["description"],
				article["url"],
				article["content"],
				article["published_at"]
			))

			if cursor.rowcount == 1:
				inserted += 1
			else:
				skipped += 1

		except Exception as e:
			print(f"Error inserting article: {e}")

	conn.commit()
	cursor.close()
	conn.close()
	print(f"Done - {inserted} inserted, {skipped} skipped (duplicates)")
