import os
import time
import requests

YEAR = 2012
OUTPUT_FILE = "src/data/movies2012.js"

TOKEN = os.getenv("TMDB_TOKEN")

if not TOKEN:
    print("ERROR: TMDB_TOKEN is not set.")
    raise SystemExit(1)

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "accept": "application/json",
}

session = requests.Session()
session.headers.update(headers)

movies = []


def get_page(page):
    url = "https://api.themoviedb.org/3/discover/movie"

    params = {
        "language": "en-US",
        "sort_by": "primary_release_date.asc",
        "primary_release_year": YEAR,
        "with_original_language": "ta",
        "page": page,
        "include_adult": "false",
    }

    for attempt in range(1, 6):
        try:
            response = session.get(
                url,
                params=params,
                timeout=30,
            )

            if response.status_code == 429:
                wait_time = 5 * attempt
                print(f"Rate limited. Waiting {wait_time}s...")
                time.sleep(wait_time)
                continue

            response.raise_for_status()
            return response.json()

        except requests.RequestException as error:
            print(
                f"Connection error on page {page}, "
                f"attempt {attempt}/5"
            )
            print(error)

            if attempt < 5:
                time.sleep(3 * attempt)
            else:
                raise


for page in range(1, 21):
    print(f"Fetching page {page}...")

    data = get_page(page)

    results = data.get("results", [])

    if not results:
        break

    for movie in results:
        title = movie.get("title") or movie.get("original_title")

        if not title:
            continue

        movies.append({
            "name": title,
            "year": YEAR,
            "category": ["All Movies", str(YEAR)],
            "genre": [],
            "language": "Tamil",
            "rating": "",
            "runtime": "",
            "certificate": "",
            "description": "",
            "imgUrl": "",
        })

    total_pages = data.get("total_pages", page)

    if page >= total_pages:
        break

    time.sleep(1)


print(f"\nFound {len(movies)} Tamil movies for {YEAR}")

with open(OUTPUT_FILE, "w", encoding="utf-8") as file:
    file.write("const movies2012 = [\n")

    for movie in movies:
        file.write("  {\n")
        file.write(f"    name: {movie['name']!r},\n")
        file.write(f"    year: {movie['year']},\n")
        file.write(f"    category: {movie['category']!r},\n")
        file.write(f"    genre: {movie['genre']!r},\n")
        file.write(f"    language: {movie['language']!r},\n")
        file.write(f"    rating: {movie['rating']!r},\n")
        file.write(f"    runtime: {movie['runtime']!r},\n")
        file.write(f"    certificate: {movie['certificate']!r},\n")
        file.write(f"    description: {movie['description']!r},\n")
        file.write(f"    imgUrl: {movie['imgUrl']!r},\n")
        file.write("  },\n")

    file.write("];\n\n")
    file.write("export default movies2012;\n")

print(f"Created: {OUTPUT_FILE}")
