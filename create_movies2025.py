import os
import time
import requests

YEAR = 2025

TMDB_TOKEN = os.getenv("TMDB_TOKEN")

if not TMDB_TOKEN:
    raise SystemExit("TMDB_TOKEN is not set.")

url = "https://api.themoviedb.org/3/discover/movie"

headers = {
    "Authorization": f"Bearer {TMDB_TOKEN}",
    "accept": "application/json",
}

movies = []
seen = set()

for page in range(1, 21):
    params = {
        "with_original_language": "ta",
        "primary_release_year": YEAR,
        "sort_by": "popularity.desc",
        "page": page,
    }

    for attempt in range(5):
        try:
            response = requests.get(
                url,
                headers=headers,
                params=params,
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()
            break
        except requests.RequestException as e:
            print(f"Page {page}, attempt {attempt + 1} failed: {e}")
            time.sleep(2)
    else:
        print(f"Skipping page {page}")
        continue

    results = data.get("results", [])

    if not results:
        break

    for movie in results:
        title = (
            movie.get("title")
            or movie.get("original_title")
            or ""
        ).strip()

        if not title:
            continue

        key = f"{title.lower()}-{YEAR}"

        if key in seen:
            continue

        seen.add(key)

        movies.append({
            "name": title,
            "year": YEAR,
            "category": ["All Movies", str(YEAR)],
            "genre": [],
            "language": "Tamil",
            "rating": 0.0,
            "runtime": 0,
            "certificate": "",
            "description": "",
            "imgUrl": "",
        })

    print(f"Page {page}: {len(results)} results")
    time.sleep(0.5)

output_file = f"src/data/movies{YEAR}.js"

with open(output_file, "w", encoding="utf-8") as f:
    f.write("const movies = [\n\n")

    for movie in movies:
        f.write("  {\n")
        f.write(f"    name: {movie['name']!r},\n")
        f.write(f"    year: {movie['year']},\n")
        f.write(f"    category: {movie['category']!r},\n")
        f.write(f"    genre: {movie['genre']!r},\n")
        f.write(f"    language: {movie['language']!r},\n")
        f.write(f"    rating: {movie['rating']},\n")
        f.write(f"    runtime: {movie['runtime']},\n")
        f.write(f"    certificate: {movie['certificate']!r},\n")
        f.write(f"    description: {movie['description']!r},\n")
        f.write(f"    imgUrl: {movie['imgUrl']!r},\n")
        f.write("  },\n\n")

    f.write("];\n\n")
    f.write("export default movies;\n")

print()
print(f"Found {len(movies)} Tamil movies for {YEAR}.")
print(f"Created: {output_file}")
