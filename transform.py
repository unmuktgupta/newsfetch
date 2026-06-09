from datetime import datetime

def clean_article(article):
	source = article.get("source",{}).get("name","Unknown")

	author = article.get("author") or "Unknown"
	title = article.get("title") or ""
	description = article.get("description") or ""
	url = article.get("url") or ""

	content = article.get("description") or ""
	if "[+" in content:
		content = content[:content.index("[+")].strip()

	published_at_str = article.get("publishedAt") or ""
	try:
		published_at = datetime.strptime(published_at_str, "%Y-%m-%dT%H:%M:%SZ")
	except ValueError:
		published_at = None

	return {
		"title": title,
		"author": author,
		"source": source,
		"description": description,
		"url": url,
		"content": content,
		"published_at": published_at
	}

def transform_articles(raw_articles):
	cleaned = []
	seen_urls = set()

	for article in raw_articles:
		cleaned_article = clean_article(article)

		if cleaned_article["url"] in seen_urls:
			continue


		seen_urls.add(cleaned_article["url"])
		cleaned.append(cleaned_article)

	return cleaned
