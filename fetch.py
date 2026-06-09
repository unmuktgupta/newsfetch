import requests
import json
import os
from dotenv import load_dotenv
from transform import transform_articles

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '.env'))

API_KEY = os.getenv("NEWS_API_KEY")
print("Key loaded:", API_KEY)

url = "https://newsapi.org/v2/top-headlines"

params = {
    "category":"technology",
    "language":"en",
    "pageSize":5,
    "apiKey": API_KEY
}

response = requests.get(url, params=params)

data = response.json()

articles = data["articles"]
cleaned = transform_articles(articles)

for article in cleaned:
	print("---")
	for key, value in article.items():
		print(f"{key}: {value}")

from load import insert_articles
insert_articles(cleaned)
