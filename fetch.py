import requests
import json
import os
from dotenv import load_dotenv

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

print(json.dumps(data, indent=2))

articles = data["articles"]

for article in articles:
	print("---")
	print("Title:",article["title"])
	print("Source:",article["source"]["name"])
	print("Publised:",article["publishedAt"])
	print("Description:",article["description"])
