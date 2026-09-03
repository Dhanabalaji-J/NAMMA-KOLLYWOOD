import os
import time
import requests

YEAR = 2019
OUTPUT_FILE = f"src/data/movies{YEAR}.js"

TOKEN = os.getenv("TMDB_TOKEN")

if not TOKEN:
    print("ERROR: TMDB_TOKEN is not set.")
    exit(1)

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}

url = "https://api.themoviedb.org/3/discover/movie"

movies = []

for page in range(1, 21):
    params = {
        "with_original_language": "ta",
        "primary_release_year": YEAR,
        "sort_by": "primary_release_date.asc",
        "page": page
    }

    for attempt in range(5):
        try:
            response = requests.get(
                url,
                headers=headers,
                params=params,
                timeout=30
            )

            if response.status_code == 200:
                data = response.json()
                results = data.get("results", [])
                movies.extend(results)

                print(
                    f"Page {page}: {len(results)} movies "
                    f"(total {len(movies)})"
                )
                break

            print(
                f"Request failed: {response.status_code} "
                f"(attempt {attempt + 1}/5)"
            )

        except Exception as e:
            print(
                f"Connection error: {e} "
                f"(attempt {attempt + 1}/5)"
            )

        time.sleep(2)

    time.sleep(0.5)

# Remove duplicate TMDB IDs
unique_movies = {}
for movie in movies:
    unique_movies[movie["id"]] = movie

movies = list(unique_movies.values())

print(f"\nFound {len(movies)} Tamil movies for {YEAR}")

js_lines = [
    f"// Tamil movies released in {YEAR}",
    "",
    "const movies = ["
]

for movie in movies:
    title = (
        movie.get("title")
        or movie.get("original_title")
        or ""
    )

    title = title.replace("\\", "\\\\").replace('"', '\\"')

    js_lines.append(
        "  {"
        f'name: "{title}", '
        f"year: {YEAR}, "
        'category: ["Movie"], '
        "genre: [], "
        'language: "Tamil", '
        "rating: 0.0, "
        "runtime: 0, "
        'certificate: "", '
        'description: "", '
        'imgUrl: ""'
        "},"
    )

js_lines.extend([
    "];",
    "",
    "export default movies;",
    ""
])

with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    f.write("\n".join(js_lines))

print(f"Created {OUTPUT_FILE}")
