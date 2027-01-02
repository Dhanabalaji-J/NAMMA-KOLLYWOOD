import { useMemo, useState } from 'react';
import Header from '../components/Header';
import HomeDownside from '../components/HomeDownside';
import MovieDetailsModal from '../components/MovieDetailsModal';
import MoviePoster from '../components/MoviePoster';
import { getAllMovies } from '../services/movieService';

function getGenreText(movie) {
  if (Array.isArray(movie.genre)) {
    return movie.genre.join(', ');
  }

  return movie.genre || '';
}


// =====================================================
// MOVIES PAGE
// =====================================================

export default function Movies() {

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedMovie, setSelectedMovie] = useState(null);


  // =====================================================
  // GET ALL TAMIL MOVIES
  // =====================================================

  const allMovies = useMemo(() => {

    return getAllMovies().filter(
      movie =>
        (movie.language || '').toLowerCase() === 'tamil'
    );

  }, []);


  // =====================================================
  // AVAILABLE GENRES
  // =====================================================

  const availableGenres = useMemo(() => {

    const genres = new Set();

    allMovies.forEach(movie => {

      if (!movie.genre) return;

      getGenreText(movie)
  .split(',')
  .forEach(genre => {
    if (genre.trim()) {
      genres.add(genre.trim());
    }
  });

    });

    return [...genres].sort();

  }, [allMovies]);


  // =====================================================
  // AVAILABLE YEARS
  // =====================================================

  const availableYears = useMemo(() => {

    const years = new Set();

    allMovies.forEach(movie => {

      if (movie.year) {
        years.add(String(movie.year));
      }

    });

    return [...years].sort(
      (a, b) => Number(a) - Number(b)
    );

  }, [allMovies]);


  // =====================================================
  // FILTER MOVIES
  // =====================================================

  const filteredMovies = useMemo(() => {

    let movies = [...allMovies];


    // -----------------------------------------------
    // YEAR FILTER
    // -----------------------------------------------

    if (selectedYear) {

      movies = movies.filter(
        movie => String(movie.year) === selectedYear
      );

    }


    // -----------------------------------------------
    // SEARCH FILTER
    // -----------------------------------------------

    if (searchTerm.trim()) {

      const query = searchTerm
        .toLowerCase()
        .trim();

      movies = movies.filter(movie =>

        movie.name
          ?.toLowerCase()
          .includes(query) ||

        getGenreText(movie)
  .toLowerCase()
  .includes(query)  ||

        movie.description
          ?.toLowerCase()
          .includes(query) ||

        String(movie.year)
          .includes(query)

      );

    }


    // -----------------------------------------------
    // GENRE FILTER
    // -----------------------------------------------

    if (selectedGenre) {

      movies = movies.filter(movie =>
        getGenreText(movie)
  .toLowerCase()
  .includes(
    selectedGenre.toLowerCase()
  )
      );

    }


    // -----------------------------------------------
    // SORT
    // -----------------------------------------------

    movies.sort((a, b) => {

      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }

      if (sortBy === 'year') {
        return (a.year || 0) - (b.year || 0);
      }

      if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      }

      return 0;

    });


    return movies;

  }, [
    allMovies,
    selectedYear,
    searchTerm,
    selectedGenre,
    sortBy
  ]);


  // =====================================================
  // CLEAR FILTERS
  // =====================================================

  const clearFilters = () => {

    setSearchTerm('');
    setSelectedGenre('');
    setSelectedYear('');
    setSortBy('name');

  };


  // =====================================================
  // MOVIE CARD
  // =====================================================

  const openMovieFromKeyboard = (event, movie) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedMovie(movie);
    }
  };

  const renderCard = movie => (
  <div
    className="movie-card"
    key={`${movie.name}-${movie.year}`}
    role="button"
    tabIndex={0}
    aria-label={`View details for ${movie.name} (${movie.year})`}
    onClick={() => setSelectedMovie(movie)}
    onKeyDown={event => openMovieFromKeyboard(event, movie)}
  >
    <div className="movie-poster">
      <MoviePoster movie={movie} />
    </div>

    <div className="movie-info">
      <span className="movie-title">
        {movie.name}
      </span>

      <div className="movie-meta">
        <span className="year">
          {movie.year}
        </span>

        <span className="rating">
          ⭐ {movie.rating}
        </span>
      </div>
    </div>
  </div>
);


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <>

      <Header />


      <div className="home-container">


        {/* =================================================
            SEARCH + FILTER SECTION
            ================================================= */}

        <div className="search-filter-section">


          {/* SEARCH */}

          <div className="search-container">

            <input
              type="text"
              value={searchTerm}
              onChange={e =>
                setSearchTerm(e.target.value)
              }
              placeholder="Search Tamil movies..."
              className="search-input"
            />

          </div>


          {/* FILTER CONTROLS */}

          <div className="filter-controls">


            {/* GENRE */}

            <div className="filter-group">

              <label htmlFor="genre-filter">
                Genre:
              </label>

              <select
                id="genre-filter"
                value={selectedGenre}
                onChange={e =>
                  setSelectedGenre(e.target.value)
                }
                className="filter-select"
              >

                <option value="">
                  All Genres
                </option>

                {availableGenres.map(genre => (

                  <option
                    key={genre}
                    value={genre}
                  >
                    {genre}
                  </option>

                ))}

              </select>

            </div>


            {/* YEAR */}

            <div className="filter-group">

              <label htmlFor="year-filter">
                Year:
              </label>

              <select
                id="year-filter"
                value={selectedYear}
                onChange={e =>
                  setSelectedYear(e.target.value)
                }
                className="filter-select"
              >

                <option value="">
                  All Movies
                </option>

                {availableYears.map(year => (

                  <option
                    key={year}
                    value={year}
                  >
                    {year}
                  </option>

                ))}

              </select>

            </div>


            {/* SORT */}

            <div className="filter-group">

              <label htmlFor="sort-by">
                Sort by:
              </label>

              <select
                id="sort-by"
                value={sortBy}
                onChange={e =>
                  setSortBy(e.target.value)
                }
                className="filter-select"
              >

                <option value="name">
                  Name
                </option>

                <option value="year">
                  Year
                </option>

                <option value="rating">
                  Rating
                </option>

              </select>

            </div>


            {/* CLEAR */}

            <button
              className="clear-filters-btn"
              onClick={clearFilters}
            >
              Reset
            </button>


            {/* VIEW MODE */}

            <div className="view-toggle">

              <button
                className={`view-mode-btn ${
                  viewMode === 'grid'
                    ? 'active'
                    : ''
                }`}
                onClick={() =>
                  setViewMode('grid')
                }
              >
                ⊞ Grid
              </button>


              <button
                className={`view-mode-btn ${
                  viewMode === 'list'
                    ? 'active'
                    : ''
                }`}
                onClick={() =>
                  setViewMode('list')
                }
              >
                ☰ List
              </button>

            </div>

          </div>

        </div>


        {/* =================================================
            MOVIE RESULTS
            ================================================= */}

        <div className="search-results-container">


          <div className="search-results">

            <div className="top">

              <h4>

                {selectedYear
                  ? `Tamil Movies — ${selectedYear}`
                  : 'All Tamil Movies'}

                {' '}

                ({filteredMovies.length})

              </h4>

            </div>


            {filteredMovies.length > 0 ? (

              <div
                className={
                  viewMode === 'grid'
                    ? 'cover'
                    : 'list-view'
                }
              >

                {filteredMovies.map(movie =>

                  viewMode === 'grid'
                    ? renderCard(movie)
                    : (

                      <div
                        className="movie-card-list"
                        key={`${movie.name}-${movie.year}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`View details for ${movie.name} (${movie.year})`}
                        onClick={() => setSelectedMovie(movie)}
                        onKeyDown={event => openMovieFromKeyboard(event, movie)}
                      >

                        <MoviePoster movie={movie} />


                        <div className="movie-info">

                          <span className="movie-title">
                            {movie.name}
                          </span>


                          <div className="movie-meta">

                            <span className="year">
                              {movie.year}
                            </span>

                            <span className="rating">
                              ⭐ {movie.rating}
                            </span>

                          </div>


                          <div className="movie-description">

                            {movie.description}

                          </div>

                        </div>

                      </div>

                    )

                )}

              </div>

            ) : (

              <div className="no-results">

                <p>
                  No Tamil movies found.
                </p>

              </div>

            )}

          </div>

        </div>

      </div>


      {/* =================================================
          MOVIE DETAILS MODAL
          ================================================= */}

      <MovieDetailsModal
        movie={selectedMovie}
        onClose={() =>
          setSelectedMovie(null)
        }
      />


      {/* =================================================
          FOOTER
          ================================================= */}

      <HomeDownside />

    </>

  );
}
