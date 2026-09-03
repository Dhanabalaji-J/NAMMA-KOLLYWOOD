import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Header from '../components/Header';
import HomeSide from '../components/HomeSide';
import HomeDownside from '../components/HomeDownside';
import MovieDetailsModal from '../components/MovieDetailsModal';

import {
  getAllMovies,
  searchMovies
} from '../services/movieService';


// =====================================================
// RANDOM MOVIES
// =====================================================

function randomMovies(movies, count) {
  return [...movies]
    .sort(() => Math.random() - 0.5)
    .slice(0, count);
}


// =====================================================
// HOME PAGE
// =====================================================

export default function Home() {
  const navigate = useNavigate();

  // =====================================================
  // STATE
  // =====================================================

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isFeatureVisible, setIsFeatureVisible] = useState(true);
  const [activeHero, setActiveHero] = useState(0);

  // =====================================================
  // KOLLYWOOD HEROES
  // =====================================================

  const heroes = [
    {
      name: 'Rajinikanth',
      image: '/heroes/rajinikanth.jpg'
    },
    {
      name: 'Kamal Haasan',
      image: '/heroes/kamal-haasan.jpg'
    },
    {
      name: 'Ajith Kumar',
      image: '/heroes/ajith.jpg'
    },
    {
      name: 'Vijay',
      image: '/heroes/vijay.jpg'
    },
    {
      name: 'Suriya',
      image: '/heroes/surya.jpg'
    },
    {
      name: 'Sivakarthikeyan',
      image: '/heroes/sivakarthikeyan.jpg'
    },
    {
      name: 'Karthi',
      image: '/heroes/karthi.jpg'
    }
  ];

  // =====================================================
  // TAMIL MOVIES
  // =====================================================

  const tamilMovies = useMemo(() => {
    const source = getAllMovies();

    return source.filter(
      movie => (movie.language || '').toLowerCase() === 'tamil'
    );
  }, []);

  // =====================================================
  // FEATURED MOVIES
  // =====================================================

  const featuredMovies = useMemo(() => {
    return randomMovies(tamilMovies, 10);
  }, [tamilMovies]);

  // =====================================================
  // TOP FEATURE SCROLL EFFECT
  // =====================================================

  useEffect(() => {
    const onScroll = () => {
      setIsFeatureVisible(window.scrollY < 360);
    };

    window.addEventListener('scroll', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // =====================================================
  // AUTOMATIC 3D HERO CAROUSEL
  // =====================================================

  useEffect(() => {
    const heroTimer = setInterval(() => {
      setActiveHero(current => (current + 1) % heroes.length);
    }, 4000);

    return () => {
      clearInterval(heroTimer);
    };
  }, [heroes.length]);

  // =====================================================
  // MOVIE SEARCH
  // =====================================================

  const doSearch = () => {
    const query = searchQuery.trim();

    if (!query) {
      setSearchResults([]);
      return;
    }

    const results = searchMovies(query).filter(
      movie => (movie.language || '').toLowerCase() === 'tamil'
    );

    setSearchResults(results);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <>
      <Header />

      <div className="main-content">

        <HomeSide />

        <main className="banner">

          {/* =================================================
              NAMMA KOLLYWOOD HEADING
              ================================================= */}

          <div className="namma-heading">
            <p>தமிழ் சினிமாவின் உங்கள் வீடு</p>

            <h1>Namma Kollywood</h1>

            <span>
              Discover Tamil cinema from 2010 onwards
            </span>
          </div>


          {/* =================================================
              SEARCH BAR
              ================================================= */}

          <div className="search">
            <div className="search-container">

              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyUp={e => {
                  if (e.key === 'Enter') {
                    doSearch();
                  }
                }}
                placeholder="Search Tamil movies by name, genre, or description..."
              />

              <button
                type="button"
                onClick={doSearch}
              >
                Search
              </button>

            </div>
          </div>


          {/* =================================================
              3D HERO SHOWCASE
              ================================================= */}

          <section className="home-hero-showcase">

            {/* HERO HEADING */}

            <div className="home-hero-showcase-heading">

              <div>
                <span>THE STARS OF KOLLYWOOD</span>

                <h2>⭐ Popular Heroes</h2>

                <p>
                  Celebrating the legends and stars of Tamil cinema
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/heroes')}
              >
                View All →
              </button>

            </div>


            {/* 3D STAGE */}

            <div className="hero-3d-stage">

              {heroes.map((hero, index) => {

                /*
                 * This calculates the hero's current position
                 * relative to the active/center hero.
                 *
                 * Position 3 = center
                 */
                const position =
                  (index - activeHero + heroes.length) % heroes.length;

                let transform = '';
                let zIndex = 1;
                let opacity = 1;
                let brightness = 1;

                switch (position) {

                  // LEFT OUTER
                  case 0:
                    transform =
                      'translateX(-400px) translateZ(-180px) rotateY(28deg) scale(0.72)';
                    zIndex = 1;
                    opacity = 0.72;
                    brightness = 0.65;
                    break;

                  // LEFT
                  case 1:
                    transform =
                      'translateX(-270px) translateZ(-70px) rotateY(18deg) scale(0.86)';
                    zIndex = 2;
                    opacity = 0.90;
                    brightness = 0.82;
                    break;

                  // LEFT CENTER
                  case 2:
                    transform =
                      'translateX(-135px) translateZ(20px) rotateY(9deg) scale(0.96)';
                    zIndex = 4;
                    opacity = 1;
                    brightness = 0.94;
                    break;

                  // CENTER
                  case 3:
                    transform =
                      'translateX(0px) translateZ(130px) rotateY(0deg) scale(1.08)';
                    zIndex = 10;
                    opacity = 1;
                    brightness = 1;
                    break;

                  // RIGHT CENTER
                  case 4:
                    transform =
                      'translateX(135px) translateZ(20px) rotateY(-9deg) scale(0.96)';
                    zIndex = 4;
                    opacity = 1;
                    brightness = 0.94;
                    break;

                  // RIGHT
                  case 5:
                    transform =
                      'translateX(270px) translateZ(-70px) rotateY(-18deg) scale(0.86)';
                    zIndex = 2;
                    opacity = 0.90;
                    brightness = 0.82;
                    break;

                  // RIGHT OUTER
                  case 6:
                    transform =
                      'translateX(400px) translateZ(-180px) rotateY(-28deg) scale(0.72)';
                    zIndex = 1;
                    opacity = 0.72;
                    brightness = 0.65;
                    break;

                  default:
                    break;
                }

                return (
                  <div
                    className="hero-3d-card"
                    key={hero.name}
                    onClick={() => navigate('/heroes')}
                    style={{
                      transform,
                      zIndex,
                      opacity,
                      filter: `brightness(${brightness})`
                    }}
                  >

                    <div className="hero-3d-image">

                      <img
                        src={hero.image}
                        alt={hero.name}
                      />

                      <div className="hero-3d-gradient"></div>

                      <div className="hero-3d-name">
                        {hero.name}
                      </div>

                      <div className="hero-3d-view">
                        View Profile →
                      </div>

                    </div>

                  </div>
                );
              })}

            </div>

          </section>


          {/* =================================================
              SEARCH RESULTS
              ================================================= */}

          {searchResults.length > 0 && (
            <section className="search-results">

              <h3>Search Results</h3>

              <div className="results-grid">

                {searchResults.map(movie => (
                  <div
                    className="movie-card"
                    key={movie.name}
                    onClick={() => setSelectedMovie(movie)}
                  >

                    <img
                      src={`/${movie.imgUrl}`}
                      alt={movie.name}
                    />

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
                ))}

              </div>

            </section>
          )}


          {/* =================================================
              TOP FEATURE
              ================================================= */}

          <section
            className={`top-feature ${
              isFeatureVisible ? '' : 'top-feature-scrolled'
            }`}
          >

            <div className="top-feature-heading">

              <div>

                <span className="eyebrow">
                  FEATURED IN NAMMA KOLLYWOOD
                </span>

                <h2>🔥 Top Feature</h2>

              </div>

              <button
                type="button"
                onClick={() => navigate('/movies')}
              >
                Explore Movies →
              </button>

            </div>


            <div className="featured-row">

              {(featuredMovies.length
                ? featuredMovies
                : tamilMovies
              ).map(movie => (

                <div
                  className="featured-card"
                  key={movie.name}
                  onClick={() => setSelectedMovie(movie)}
                >

                  <img
                    src={`/${movie.imgUrl}`}
                    alt={movie.name}
                  />

                  <div className="featured-card-info">

                    <strong>{movie.name}</strong>

                    <span>
                      {movie.year} • ⭐ {movie.rating}
                    </span>

                  </div>

                </div>

              ))}

              {!featuredMovies.length && (
                <div className="feature-empty">
                  Tamil movie features will appear here
                  as the new 1990+ dataset is added.
                </div>
              )}

            </div>

          </section>


          {/* =================================================
              EXPLORE NAMMA KOLLYWOOD
              ================================================= */}

          <section className="home-main">

            <h4>Explore Namma Kollywood</h4>

            <div className="fav-mov">

              <button
                type="button"
                onClick={() => navigate('/movies')}
              >
                🎬 Movies
              </button>

              <button
                type="button"
                onClick={() => navigate('/heroes')}
              >
                ⭐ Heroes
              </button>

              <button
                type="button"
                onClick={() => navigate('/heroines')}
              >
                🌟 Heroines
              </button>

              <button
                type="button"
                onClick={() => navigate('/kollywood-history')}
              >
                📖 Kollywood History
              </button>

            </div>

          </section>

        </main>

      </div>


      {/* =====================================================
          MOVIE DETAILS MODAL
          ===================================================== */}

      <MovieDetailsModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
      />


      {/* =====================================================
          HOME DOWNSIDE / FOOTER
          ===================================================== */}

      <HomeDownside />

    </>
  );
}
