import json
import time
from groq import Groq
from database import get_connection
from config import GROQ_API_KEY

client = Groq(api_key=GROQ_API_KEY)

def enrich_articles():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, title, description, content 
        FROM articles 
        WHERE summary IS NULL
    """)

    articles = cursor.fetchall()
    print(f"Found {len(articles)} articles to enrich")

    for article in articles:
        id, title, description, content = article

        text = f"Title: {title}\nDescription: {description}\nContent: {content}"

        try:
            response = client.chat.completions.create(
                model="meta-llama/llama-4-scout-17b-16e-instruct",
                max_tokens=300,
                messages=[
                    {
                        "role": "user",
                        "content": f"""Analyze this news article and respond with ONLY a JSON object, no other text, no markdown, no backticks:
{{
  "summary": "2 sentence summary of the article",
  "tags": ["tag1", "tag2", "tag3"]
}}

Article:
{text}"""
                    }
                ]
            )

            raw = response.choices[0].message.content.strip()

            # Strip markdown backticks if model adds them anyway
            if raw.startswith("```"):
                raw = raw.split("```")[1]
                if raw.startswith("json"):
                    raw = raw[4:]
            
            parsed = json.loads(raw)

            summary = parsed["summary"]
            tags = ", ".join(parsed["tags"])

            cursor.execute("""
                UPDATE articles 
                SET summary = %s, tags = %s 
                WHERE id = %s
            """, (summary, tags, id))

            conn.commit()
            print(f"Enriched: {title[:60]}...")

            time.sleep(1)

        except Exception as e:
            print(f"Error enriching article {id}: {e}")

    cursor.close()
    conn.close()
    print("Enrichment complete")

if __name__ == "__main__":
    enrich_articles()
