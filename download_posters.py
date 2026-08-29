import json
import os
import re
import sys
import time
import shutil
from pathlib import Path
from difflib import SequenceMatcher

try:
    import requests
except ImportError:
    print("ERROR: requests is not installed.")
    print("Run: pip install requests")
    sys.exit(1)


# =========================================================
# SETTINGS
# =========================================================

YEAR = 2010

ROOT = Path(__file__).resolve().parent

DATASET_PATH = ROOT / "src" / "data" / f"movies{YEAR}.js"

BACKUP_PATH = ROOT / "src" / "data" / f"movies{YEAR}.backup.js"

OUTPUT_DIR = ROOT / "public" / "assets" / "images" / "movies"

MISSING_FILE = ROOT / f"missing-posters-{YEAR}.txt"

TMDB_SEARCH_URL = "https://api.themoviedb.org/3/search/movie"
TMDB_DETAILS_URL = "https://api.themoviedb.org/3/movie"
TMDB_RELEASE_DATES_URL = "https://api.themoviedb.org/3/movie"
TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500"


# =========================================================
# HELPERS
# =========================================================

def normalize_title(title):
    title = str(title).lower()
    title = title.replace("&", "and")
    title = re.sub(r"[^a-z0-9]+", " ", title)
    return " ".join(title.split())


def slugify(title):
    title = str(title).lower().strip()
    title = re.sub(r"[^a-z0-9]+", "-", title)
    return title.strip("-")


# =========================================================
# LOAD DATASET
# =========================================================

def load_movies():
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found:\n{DATASET_PATH}"
        )

    text = DATASET_PATH.read_text(encoding="utf-8")

    start = text.find("[")
    end = text.rfind("]")

    if start == -1 or end == -1 or end <= start:
        raise ValueError(
            f"Could not find movie array in {DATASET_PATH.name}"
        )

    array_text = text[start:end + 1]

    try:
        return json.loads(array_text)
    except json.JSONDecodeError:
        pass

    # Handle common JavaScript-object formatting.
    cleaned = array_text

    cleaned = re.sub(
        r"//.*?$",
        "",
        cleaned,
        flags=re.MULTILINE
    )

    cleaned = re.sub(
        r"/\*.*?\*/",
        "",
        cleaned,
        flags=re.DOTALL
    )

    cleaned = re.sub(
        r'([{,]\s*)([A-Za-z_$][A-Za-z0-9_$]*)\s*:',
        r'\1"\2":',
        cleaned
    )

    cleaned = re.sub(
        r"'([^'\\]*(?:\\.[^'\\]*)*)'",
        lambda m: '"' + m.group(1).replace('"', '\\"') + '"',
        cleaned
    )

    cleaned = re.sub(
        r",\s*([}\]])",
        r"\1",
        cleaned
    )

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"Could not parse {DATASET_PATH.name}.\n"
            "Make sure it contains a normal JavaScript array of movie objects."
        ) from exc


# =========================================================
# TMDB REQUEST
# =========================================================

def tmdb_get(session, token, url, params=None):
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/json",
    }

    last_error = None

    for attempt in range(1, 4):
        try:
            response = session.get(
                url,
                headers=headers,
                params=params or {},
                timeout=30,
            )

            if response.status_code == 401:
                raise RuntimeError(
                    "TMDB returned 401. Your TMDB Read Access Token is invalid."
                )

            if response.status_code == 429:
                retry_after = response.headers.get("Retry-After")
                wait = float(retry_after) if retry_after else 5.0
                print(f"    -> TMDB rate limit. Waiting {wait:.1f}s...")
                time.sleep(min(wait, 20.0))
                continue

            response.raise_for_status()
            return response.json()

        except requests.RequestException as exc:
            last_error = exc

            if attempt < 3:
                wait = attempt * 3
                print(
                    f"    -> Connection error. Retry {attempt}/2 "
                    f"after {wait}s..."
                )
                time.sleep(wait)

    raise last_error


# =========================================================
# SEARCH TMDB
# =========================================================

def search_movie(session, token, title, year):
    queries = [
        (title, year),
        (title, None),
    ]

    cleaned_title = re.sub(
        r"\([^)]*\)|\[[^]]*\]",
        "",
        title
    ).strip()

    if normalize_title(cleaned_title) != normalize_title(title):
        queries.append((cleaned_title, year))

    all_results = {}

    for query, query_year in queries:
        params = {
            "query": query,
            "language": "en-US",
            "include_adult": "false",
            "page": 1,
        }

        if query_year:
            params["year"] = query_year

        data = tmdb_get(
            session,
            token,
            TMDB_SEARCH_URL,
            params
        )

        for result in data.get("results", []):
            movie_id = result.get("id")
            if movie_id:
                all_results[movie_id] = result

        if all_results:
            time.sleep(0.5)

    if not all_results:
        return None

    candidates = [
        movie
        for movie in all_results.values()
        if movie.get("poster_path")
    ]

    if not candidates:
        return None

    target = normalize_title(title)

    def score(movie):
        tmdb_title = normalize_title(movie.get("title", ""))
        original_title = normalize_title(
            movie.get("original_title", "")
        )

        similarity = max(
            SequenceMatcher(None, target, tmdb_title).ratio(),
            SequenceMatcher(None, target, original_title).ratio()
        )

        release_date = movie.get("release_date", "")
        release_year = None

        if release_date:
            try:
                release_year = int(release_date[:4])
            except ValueError:
                pass

        year_score = 0
        if release_year == year:
            year_score = 1.0
        elif release_year and abs(release_year - year) == 1:
            year_score = 0.5

        # Strong preference for Tamil originals.
        language_score = 1.0 if movie.get("original_language") == "ta" else 0

        poster_score = 0.2 if movie.get("poster_path") else 0

        return (
            similarity * 0.55
            + year_score * 0.25
            + language_score * 0.15
            + poster_score * 0.05
        )

    candidates.sort(key=score, reverse=True)

    best = candidates[0]

    # Don't accept obviously unrelated results.
    if score(best) < 0.50:
        return None

    return best


# =========================================================
# GET FULL TMDB DETAILS
# =========================================================

def get_movie_details(session, token, movie_id):
    url = f"{TMDB_DETAILS_URL}/{movie_id}"

    return tmdb_get(
        session,
        token,
        url,
        {
            "language": "en-US"
        }
    )


# =========================================================
# GET CERTIFICATE
# =========================================================

def get_certificate(session, token, movie_id):
    url = f"{TMDB_RELEASE_DATES_URL}/{movie_id}/release_dates"

    try:
        data = tmdb_get(
            session,
            token,
            url
        )
    except Exception:
        return ""

    # Prefer Indian certification when available, then fall back
    # to other countries because older Tamil films may not have
    # an India certification recorded by TMDB.
    country_priority = ["IN", "US", "GB"]

    releases = data.get("results", [])

    for country in country_priority:
        for entry in releases:
            if entry.get("iso_3166_1") != country:
                continue

            dates = entry.get("release_dates", [])

            for release in dates:
                certification = str(
                    release.get("certification", "")
                ).strip()

                if certification:
                    return certification

    # Final fallback: any non-empty certification.
    for entry in releases:
        for release in entry.get("release_dates", []):
            certification = str(
                release.get("certification", "")
            ).strip()

            if certification:
                return certification

    return ""


# =========================================================
# DOWNLOAD POSTER
# =========================================================

def download_poster(session, poster_path, destination):
    url = TMDB_IMAGE_URL + poster_path

    last_error = None

    for attempt in range(1, 4):
        try:
            response = session.get(
                url,
                timeout=30,
            )

            response.raise_for_status()

            content_type = response.headers.get(
                "Content-Type",
                ""
            )

            if not content_type.startswith("image/"):
                raise RuntimeError(
                    "TMDB did not return an image."
                )

            destination.write_bytes(response.content)
            return

        except requests.RequestException as exc:
            last_error = exc

            if attempt < 3:
                time.sleep(attempt * 2)

    raise last_error


# =========================================================
# UPDATE MOVIE OBJECT
# =========================================================

def update_movie(movie, tmdb_movie):
    release_date = tmdb_movie.get("release_date", "")

    if release_date:
        try:
            release_year = int(release_date[:4])
            movie["year"] = release_year
        except ValueError:
            pass

    movie["rating"] = round(
        float(tmdb_movie.get("vote_average", 0) or 0),
        1
    )

    # TMDB runtime is returned in minutes.
    runtime = tmdb_movie.get("runtime")

    if runtime is not None:
        try:
            movie["runtime"] = int(runtime)
        except (TypeError, ValueError):
            movie["runtime"] = 0

    # Certificate is filled separately from TMDB release_dates.
    # Keep the existing value if TMDB has no certification.
    if not movie.get("certificate"):
        movie["certificate"] = ""

    certificate = str(
        tmdb_movie.get("certificate", "")
    ).strip()

    if certificate:
        movie["certificate"] = certificate

    overview = (
        tmdb_movie.get("overview")
        or movie.get("description")
        or ""
    )

    movie["description"] = overview

    original_language = tmdb_movie.get(
        "original_language"
    )

    if original_language == "ta":
        movie["language"] = "Tamil"

    genres = tmdb_movie.get("genres", [])

    if genres:
        movie["genre"] = ", ".join(
            genre["name"]
            for genre in genres
            if genre.get("name")
        )

    poster_path = tmdb_movie.get("poster_path")

    if poster_path:
        movie["imgUrl"] = (
            f"{slugify(movie['name'])}.jpg"
        )

    # Preserve / ensure the year category.
    categories = movie.get("category", [])

    if not isinstance(categories, list):
        categories = []

    if "All Movies" not in categories:
        categories.insert(0, "All Movies")

    year_category = str(movie.get("year", YEAR))

    if year_category not in categories:
        categories.append(year_category)

    movie["category"] = categories

    return movie


# =========================================================
# SAVE DATASET
# =========================================================

def save_movies(movies):
    content = (
        "// Auto-updated from TMDB\n"
        f"// Tamil movies - {YEAR}\n\n"
        "const movies = "
        + json.dumps(
            movies,
            ensure_ascii=False,
            indent=2
        )
        + ";\n\n"
        "export default movies;\n"
    )

    DATASET_PATH.write_text(
        content,
        encoding="utf-8"
    )


# =========================================================
# MAIN
# =========================================================

def main():
    print()
    print("=" * 70)
    print("     NAMMA KOLLYWOOD - TMDB MOVIE DATA + POSTER DOWNLOADER")
    print("=" * 70)
    print()

    token = os.getenv("TMDB_TOKEN")

    if not token:
        print("ERROR: TMDB_TOKEN is not set.")
        print()
        print("PowerShell:")
        print('$env:TMDB_TOKEN="YOUR_TOKEN_HERE"')
        sys.exit(1)

    try:
        movies = load_movies()
    except Exception as exc:
        print(f"ERROR: {exc}")
        sys.exit(1)

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    # Make one backup before modifying the dataset.
    shutil.copy2(
        DATASET_PATH,
        BACKUP_PATH
    )

    session = requests.Session()

    session.headers.update({
        "User-Agent": "Namma-Kollywood-TMDB-Updater/1.0",
        "Connection": "keep-alive",
    })

    downloaded = 0
    skipped = 0
    updated = 0
    missing = []

    print(f"Year       : {YEAR}")
    print(f"Dataset    : {DATASET_PATH}")
    print(f"Backup     : {BACKUP_PATH}")
    print(f"Poster dir : {OUTPUT_DIR}")
    print(f"Movies     : {len(movies)}")
    print()

    for index, movie in enumerate(movies, start=1):
        title = str(movie.get("name", "")).strip()

        if not title:
            continue

        try:
            movie_year = int(movie.get("year", YEAR))
        except (TypeError, ValueError):
            movie_year = YEAR

        filename = slugify(title) + ".jpg"
        destination = OUTPUT_DIR / filename

        print(f"[{index}/{len(movies)}] {title}")

        try:
            tmdb_movie = search_movie(
                session,
                token,
                title,
                movie_year
            )

            if not tmdb_movie:
                print("    -> no confident TMDB match")
                missing.append(title)
                continue

            tmdb_title = tmdb_movie.get(
                "title",
                "Unknown"
            )

            release_date = tmdb_movie.get(
                "release_date",
                ""
            )

            language = tmdb_movie.get(
                "original_language",
                ""
            )

            print(f"    -> TMDB: {tmdb_title}")

            if release_date:
                print(f"    -> Release: {release_date}")

            print(f"    -> Language: {language}")

            details = get_movie_details(
                session,
                token,
                tmdb_movie["id"]
            )

            certificate = get_certificate(
                session,
                token,
                tmdb_movie["id"]
            )

            if certificate:
                details["certificate"] = certificate

            # Only use the details if it is still a 2010 movie.
            details_release = details.get(
                "release_date",
                ""
            )

            if details_release:
                try:
                    details_year = int(
                        details_release[:4]
                    )
                except ValueError:
                    details_year = movie_year
            else:
                details_year = movie_year

            if details_year != YEAR:
                print(
                    f"    -> skipped: matched film is "
                    f"{details_year}, not {YEAR}"
                )
                missing.append(title)
                continue

            # Update rating, description, genre, language, imgUrl, category.
            update_movie(movie, details)
            updated += 1

            rating = movie.get("rating", 0)
            runtime = movie.get("runtime", 0)
            description = movie.get("description", "")

            certificate = movie.get("certificate", "")

            print(f"    -> Rating: {rating}")
            print(f"    -> Runtime: {runtime} min")
            print(
                f"    -> Certificate: "
                f"{certificate if certificate else 'not available'}"
            )
            print(
                f"    -> Description: "
                f"{'yes' if description else 'no'}"
            )

            poster_path = details.get("poster_path")

            if poster_path:
                if destination.exists():
                    print("    -> poster already exists")
                    skipped += 1
                else:
                    download_poster(
                        session,
                        poster_path,
                        destination
                    )

                    print(
                        f"    -> poster downloaded: {filename}"
                    )

                    downloaded += 1
            else:
                print("    -> no poster available")
                missing.append(title)

            time.sleep(1.0)

        except Exception as exc:
            print(f"    -> ERROR: {exc}")
            missing.append(title)

    # Save all successful metadata changes.
    save_movies(movies)

    if missing:
        # Remove duplicate missing titles while preserving order.
        unique_missing = list(dict.fromkeys(missing))

        MISSING_FILE.write_text(
            "\n".join(unique_missing),
            encoding="utf-8"
        )

    print()
    print("=" * 70)
    print("                              DONE")
    print("=" * 70)
    print(f"Total movies : {len(movies)}")
    print(f"Updated data : {updated}")
    print(f"Downloaded   : {downloaded}")
    print(f"Skipped      : {skipped}")
    print(f"Missing      : {len(set(missing))}")
    print()
    print(f"Backup saved : {BACKUP_PATH}")

    if missing:
        print(f"Missing list : {MISSING_FILE}")

    print()


if __name__ == "__main__":
    main()
