import os
import re
import time
from pathlib import Path

import requests


# ============================================================
# SETTINGS
# ============================================================

YEAR = 2025

ROOT = Path(__file__).resolve().parent

DATASET_PATH = ROOT / "src" / "data" / f"movies{YEAR}.js"
BACKUP_PATH = ROOT / "src" / "data" / f"movies{YEAR}.backup.js"

OUTPUT_DIR = ROOT / "public" / "assets" / "images" / "movies"
MISSING_FILE = ROOT / f"missing-posters-{YEAR}.txt"

TOKEN = os.getenv("TMDB_TOKEN")

if not TOKEN:
    print("ERROR: TMDB_TOKEN is not set.")
    print('Run: export TMDB_TOKEN="YOUR_TOKEN"')
    raise SystemExit(1)

if not DATASET_PATH.exists():
    print(f"ERROR: Dataset not found: {DATASET_PATH}")
    raise SystemExit(1)


# ============================================================
# TMDB SETUP
# ============================================================

HEADERS = {
    "Authorization": f"Bearer {TOKEN}",
    "accept": "application/json",
}

session = requests.Session()
session.headers.update(HEADERS)

TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500"


# ============================================================
# REQUEST HELPER
# ============================================================

def tmdb_get(url, params=None):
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
                f"Connection error "
                f"(attempt {attempt}/5): {error}"
            )

            if attempt == 5:
                return None

            time.sleep(3 * attempt)

    return None


# ============================================================
# MOVIE NAME PARSER
# ============================================================

def extract_movie_names(text):
    pattern = r"name:\s*['\"](.*?)['\"]"
    return re.findall(pattern, text)


# ============================================================
# JS STRING ESCAPING
# ============================================================

def js_string(value):
    if value is None:
        value = ""

    value = str(value)

    value = value.replace("\\", "\\\\")
    value = value.replace("'", "\\'")
    value = value.replace("\r", "")
    value = value.replace("\n", " ")

    return f"'{value}'"


# ============================================================
# SEARCH MOVIE
# ============================================================

def search_movie(movie_name, movie_year):
    url = "https://api.themoviedb.org/3/search/movie"

    params = {
        "query": movie_name,
        "language": "en-US",
        "include_adult": "false",
        "page": 1,
    }

    data = tmdb_get(url, params)

    if not data:
        return None

    results = data.get("results", [])

    if not results:
        return None

    # Prefer Tamil results
    tamil_results = [
        movie
        for movie in results
        if movie.get("original_language") == "ta"
    ]

    if tamil_results:
        return tamil_results[0]

    return results[0]


# ============================================================
# GET MOVIE DETAILS
# ============================================================

def get_movie_details(movie_id):
    url = f"https://api.themoviedb.org/3/movie/{movie_id}"

    params = {
        "language": "en-US",
    }

    return tmdb_get(url, params)


# ============================================================
# GET CERTIFICATE
# ============================================================

def get_certificate(movie_id):
    url = (
        f"https://api.themoviedb.org/3/movie/"
        f"{movie_id}/release_dates"
    )

    data = tmdb_get(url)

    if not data:
        return ""

    releases = data.get("results", [])

    preferred_countries = ["IN", "US", "GB"]

    # First try preferred countries
    for country in preferred_countries:
        for release in releases:
            if release.get("iso_3166_1") != country:
                continue

            for date in release.get("release_dates", []):
                certification = date.get("certification", "").strip()

                if certification:
                    return certification

    # Otherwise use any available certificate
    for release in releases:
        for date in release.get("release_dates", []):
            certification = date.get("certification", "").strip()

            if certification:
                return certification

    return ""


# ============================================================
# DOWNLOAD POSTER
# ============================================================

def download_poster(movie, movie_name):
    poster_path = movie.get("poster_path")

    if not poster_path:
        return ""

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    filename = re.sub(
        r"[^A-Za-z0-9._-]+",
        "_",
        movie_name.strip(),
    )

    filename = filename.strip("_")

    if not filename:
        filename = f"movie_{movie.get('id')}"

    filename = f"{filename}.jpg"

    output_path = OUTPUT_DIR / filename

    if output_path.exists():
        print(f"Poster already exists: {filename}")
        return filename

    url = TMDB_IMAGE_BASE + poster_path

    for attempt in range(1, 6):
        try:
            response = requests.get(
                url,
                timeout=30,
            )

            response.raise_for_status()

            with open(output_path, "wb") as file:
                file.write(response.content)

            print(f"Poster downloaded: {filename}")

            return filename

        except requests.RequestException as error:
            print(
                f"Poster download error "
                f"(attempt {attempt}/5): {error}"
            )

            if attempt < 5:
                time.sleep(2 * attempt)

    return ""


# ============================================================
# MAIN
# ============================================================

print("=" * 60)
print(f"NAMMA-KOLLYWOOD — {YEAR} METADATA DOWNLOADER")
print("=" * 60)

print(f"\nDataset: {DATASET_PATH}")
print(f"Posters: {OUTPUT_DIR}")

# Read existing dataset
text = DATASET_PATH.read_text(encoding="utf-8")

movie_names = extract_movie_names(text)

if not movie_names:
    print("ERROR: No movie names found in dataset.")
    raise SystemExit(1)

print(f"\nFound {len(movie_names)} movies.")

# Backup
BACKUP_PATH.write_text(text, encoding="utf-8")

print(f"Backup created: {BACKUP_PATH}")

updated_movies = []

missing_movies = []

for index, movie_name in enumerate(movie_names, start=1):

    print()
    print("-" * 60)
    print(f"[{index}/{len(movie_names)}] {movie_name}")
    search_result = search_movie(movie_name, YEAR)


    if not search_result:
        print("TMDB movie not found.")

        missing_movies.append(movie_name)

        updated_movies.append({
            "name": movie_name,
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

        continue

    movie_id = search_result.get("id")

    print(f"TMDB ID: {movie_id}")

    details = get_movie_details(movie_id)

    if not details:
        print("Could not get movie details.")

        missing_movies.append(movie_name)

        updated_movies.append({
            "name": movie_name,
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

        continue

    # --------------------------------------------------------
    # Metadata
    # --------------------------------------------------------

    genres = [
        genre.get("name")
        for genre in details.get("genres", [])
        if genre.get("name")
    ]

    language = details.get(
        "original_language",
        "ta",
    )

    rating = details.get("vote_average", "")

    if rating:
        rating = round(float(rating), 1)

    runtime = details.get("runtime", "")

    description = (
        details.get("overview")
        or search_result.get("overview")
        or ""
    )

    certificate = get_certificate(movie_id)

    # --------------------------------------------------------
    # Poster
    # --------------------------------------------------------

    img_url = download_poster(
        search_result,
        movie_name,
    )

    # --------------------------------------------------------
    # Save movie
    # --------------------------------------------------------

    updated_movies.append({
        "name": movie_name,
        "year": YEAR,
        "category": ["All Movies", str(YEAR)],
        "genre": genres,
        "language": "Tamil",
        "rating": rating,
        "runtime": runtime,
        "certificate": certificate,
        "description": description,
        "imgUrl": img_url,
    })

    time.sleep(1)


# ============================================================
# WRITE JAVASCRIPT DATASET
# ============================================================

with open(DATASET_PATH, "w", encoding="utf-8") as file:

    file.write("const movies2011 = [\n")

    for movie in updated_movies:

        file.write("  {\n")

        file.write(
            f"    name: {js_string(movie['name'])},\n"
        )

        file.write(
            f"    year: {movie['year']},\n"
        )

        file.write(
           f"    category: ['All Movies', '{YEAR}'],\n"
        )

        genres = movie["genre"]

        genre_text = ", ".join(
            js_string(genre)
            for genre in genres
        )

        file.write(
            f"    genre: [{genre_text}],\n"
        )

        file.write(
            f"    language: {js_string(movie['language'])},\n"
        )

        file.write(
            f"    rating: {repr(movie['rating'])},\n"
        )

        file.write(
            f"    runtime: {repr(movie['runtime'])},\n"
        )

        file.write(
            f"    certificate: {js_string(movie['certificate'])},\n"
        )

        file.write(
            f"    description: {js_string(movie['description'])},\n"
        )

        file.write(
            f"    imgUrl: {js_string(movie['imgUrl'])},\n"
        )

        file.write("  },\n")

    file.write("];\n\n")
    file.write("export default movies2011;\n")


# ============================================================
# MISSING MOVIES
# ============================================================

with open(MISSING_FILE, "w", encoding="utf-8") as file:
    for movie_name in missing_movies:
        file.write(movie_name + "\n")


# ============================================================
# SUMMARY
# ============================================================

print()
print("=" * 60)
print("DONE")
print("=" * 60)

print(f"Movies processed : {len(movie_names)}")
print(f"Movies updated   : {len(updated_movies)}")
print(f"Not found        : {len(missing_movies)}")
print(f"Dataset          : {DATASET_PATH}")
print(f"Backup           : {BACKUP_PATH}")
print(f"Missing list     : {MISSING_FILE}")
print(f"Posters folder   : {OUTPUT_DIR}")

print("\n2011 metadata update complete.")
