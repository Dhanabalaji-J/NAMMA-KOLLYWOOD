import os
import time
import requests

TOKEN = os.getenv("TMDB_TOKEN")

if not TOKEN:
    raise SystemExit("TMDB_TOKEN is not set")

URL = "https://api.themoviedb.org/3/discover/movie"

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "accept": "application/json",
}

movies = []

for page in range(1, 21):
    print(f"Fetching page {page}...")

    params = {
        "with_original_language": "ta",
        "primary_release_year": 2017,
        "page": page,
        "sort_by": "popularity.asc",
        "include_adult": "false",
    }

    for attempt in range(5):
        try:
            response = requests.get(
                URL,
                headers=headers,
                params=params,
                timeout=30
            )
            response.raise_for_status()
            data = response.json()
            break
        except requests.RequestException as e:
            print(f"Attempt {attempt + 1} failed: {e}")
            time.sleep(3)
    else:
        print(f"Skipping page {page}")
        continue

    movies.extend(data.get("results", []))

    if page >= data.get("total_pages", 0):
        break

    time.sleep(1)

# Remove duplicates
unique_movies = {}

for movie in movies:
    unique_movies[movie["id"]] = movie

movies = list(unique_movies.values())

print(f"Found {len(movies)} Tamil movies for 2017")

with open("src/data/movies2017.js", "w", encoding="utf-8") as f:
    f.write("const movies2017 = [\n")

    for movie in movies:
        title = (
            movie.get("title", "")
            .replace("\\", "\\\\")
            .replace('"', '\\"')
        )

        release_date = movie.get("release_date", "")
        year = int(release_date[:4]) if release_date else 2017

        f.write("  {\n")
        f.write(f'    name: "{title}",\n')
        f.write(f"    year: {year},\n")
        f.write('    category: ["Movie"],\n')
        f.write("    genre: [],\n")
        f.write('    language: "Tamil",\n')
        f.write("    rating: 0.0,\n")
        f.write("    runtime: 0,\n")
        f.write('    certificate: "",\n')
        f.write('    description: "",\n')
        f.write('    imgUrl: ""\n')
        f.write("  },\n")

    f.write("];\n\n")
    f.write("export default movies2017;\n")

print("Created: src/data/movies2017.js")
