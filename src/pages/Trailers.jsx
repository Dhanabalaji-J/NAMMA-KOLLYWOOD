import { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import HomeDownside from '../components/HomeDownside';

const TRAILER_COMMENTS_STORAGE_KEY = 'namma-kollywood-trailer-comments';

const initialMovies = [
  {id:1,title:'RRR',youtubeId:'NgBoMJy386M',rating:4.2,comments:['Amazing trailer!','Super hyped!','Best Indian cinema!'],genre:'Action',year:2022,duration:'3h 7m'},
  {id:2,title:'Pushpa 2: The Rule',youtubeId:'g3JUbgOHgdw',rating:4.5,comments:["Can't wait!",'Allu Arjun🔥','Fire movie incoming!'],genre:'Action',year:2024,duration:'3h 20m'},
  {id:3,title:'Kalki 2898 AD',youtubeId:'y1-w1kUGuz8',rating:4.6,comments:['Futuristic vibes!','Nag Ashwin nailed it!','Indian sci-fi at its best!'],genre:'Sci-Fi',year:2024,duration:'3h 1m'},
  {id:4,title:'Baahubali 2',youtubeId:'qD-6d8Wo3do',rating:4.4,comments:['Epic conclusion!','Why Kattappa killed Baahubali?','Masterpiece!'],genre:'Epic',year:2017,duration:'2h 47m'},
  {id:5,title:'KGF Chapter 2',youtubeId:'bDTUFufX-1s',rating:4.3,comments:['Rocky Bhai is back!','Mass cinema','Yash killed it!'],genre:'Action',year:2022,duration:'2h 48m'}
];

function stars(rating) {
  const rounded = Math.round(rating * 2) / 2;
  const full = Math.floor(rounded);
  const half = rounded % 1 !== 0;
  return '★'.repeat(full) + (half ? '⯪' : '') + '☆'.repeat(5-full-(half?1:0));
}

export default function Trailers() {
  const [movies, setMovies] = useState(() => {
    try {
      const savedComments = JSON.parse(
        localStorage.getItem(TRAILER_COMMENTS_STORAGE_KEY) || 'null'
      );

      if (!Array.isArray(savedComments)) return initialMovies;

      return initialMovies.map(movie => {
        const savedMovie = savedComments.find(item => item.id === movie.id);
        const comments = savedMovie?.comments;

        return {
          ...movie,
          comments: Array.isArray(comments)
            ? comments.filter(comment => typeof comment === 'string')
            : movie.comments
        };
      });
    } catch {
      return initialMovies;
    }
  });
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => {
    try {
      const commentsToSave = movies.map(movie => ({
        id: movie.id,
        comments: movie.comments
      }));
      localStorage.setItem(
        TRAILER_COMMENTS_STORAGE_KEY,
        JSON.stringify(commentsToSave)
      );
    } catch {
      // Keep trailer browsing available if browser storage is disabled.
    }
  }, [movies]);

  const filtered = useMemo(() => {
    return movies.filter(m => m.title.toLowerCase().includes(searchTerm.toLowerCase()) || m.genre.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a,b) => sortBy === 'title' ? a.title.localeCompare(b.title) : sortBy === 'year' ? b.year-a.year : b.rating-a.rating);
  }, [movies, searchTerm, sortBy]);

  const addComment = () => {
    if (!selectedMovie || !newComment.trim()) return;
    setMovies(prev => prev.map(m => m.id === selectedMovie.id ? {...m, comments:[...m.comments,newComment.trim()]} : m));
    setSelectedMovie(prev => ({...prev, comments:[...prev.comments,newComment.trim()]}));
    setNewComment('');
  };

  const deleteComment = index => {
    setMovies(prev => prev.map(m => m.id === selectedMovie.id ? {...m, comments:m.comments.filter((_,i)=>i!==index)} : m));
    setSelectedMovie(prev => ({...prev, comments:prev.comments.filter((_,i)=>i!==index)}));
  };

  return (
    <>
      <Header />
      <div className="container">
        {!selectedMovie ? (
          <div className="movie-list-view">
            <div className="header-section"><h2> Movie Trailers Collection</h2><p className="subtitle">Discover the best Indian cinema trailers</p></div>
            <div className="controls-section">
              <div className="search-container"><input value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} placeholder="Search movies or genres..." className="styled-search-input" /><button type="button" className="search-button">Search</button></div>
              <div className="sort-controls"><label htmlFor="sortBy">Sort by:</label><select value={sortBy} onChange={e=>setSortBy(e.target.value)} id="sortBy" className="styled-sort-select"><option value="rating">Rating</option><option value="title">Title</option><option value="year">Year</option></select></div>
            </div>
            <div className="movies-grid">
              {filtered.map(movie => (
                <div className="movie-card" key={movie.id} onClick={()=>setSelectedMovie(movie)}>
                  <div className="movie-thumbnail"><img src={`https://img.youtube.com/vi/${movie.youtubeId}/maxresdefault.jpg`} alt={`${movie.title} thumbnail`} className="thumbnail-image" /><div className="play-overlay"><div className="play-button">▶</div></div></div>
                  <div className="movie-info"><h3 className="movie-title">{movie.title}</h3><div className="movie-meta"><span className="genre">{movie.genre}</span><span className="year">{movie.year}</span><span className="duration">{movie.duration}</span></div><div className="rating-section"><span className="stars">{stars(movie.rating)}</span><span className="rating-number">{movie.rating}/5</span></div><div className="comments-count">{movie.comments.length} comments</div></div>
                </div>
              ))}
            </div>
            {filtered.length === 0 && <div className="no-results"><h3>No movies found</h3><p>Try adjusting your search terms</p></div>}
          </div>
        ) : (
          <div className="trailer-view">
            <div className="trailer-header"><button onClick={()=>{setSelectedMovie(null);setSearchTerm('')}} className="back-button">🢀 Back to Movies</button><div className="movie-details"><h2>{selectedMovie.title}</h2><div className="movie-meta-detailed"><span className="genre-tag">{selectedMovie.genre}</span><span className="year-tag">{selectedMovie.year}</span><span className="duration-tag">{selectedMovie.duration}</span></div></div></div>
            <div className="video-container"><iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${selectedMovie.youtubeId}?rel=0&modestbranding=1`} title={`${selectedMovie.title} trailer`} frameBorder="0" allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin"></iframe></div>
            <div className="rating-display"><div className="stars-large">{stars(selectedMovie.rating)}</div><div className="rating-text"><span className="rating-number-large">{selectedMovie.rating}</span><span className="rating-label">out of 5 stars</span></div></div>
            <div className="comments-section"><h3> Comments ({selectedMovie.comments.length})</h3>
              <div className="add-comment-form"><textarea value={newComment} onChange={e=>setNewComment(e.target.value)} placeholder="Share your thoughts about this trailer..." className="comment-textarea" maxLength="500"></textarea><div className="comment-actions"><span className="character-count">{newComment.length}/500</span><button onClick={addComment} disabled={!newComment.trim()} className="post-button">Post Comment</button></div></div>
              <div className="comments-list">{selectedMovie.comments.map((comment,i)=><div className="comment-item" key={`${comment}-${i}`}><div className="comment-content"><div className="comment-text">{comment}</div><button type="button" onClick={()=>deleteComment(i)} className="delete-comment" title="Delete comment" aria-label={`Delete comment ${i + 1}`}></button></div></div>)}{selectedMovie.comments.length===0&&<div className="no-comments"><p>No comments yet. Be the first to share your thoughts!</p></div>}</div>
            </div>
          </div>
        )}
      </div>
      <HomeDownside />
    </>
  );
}
