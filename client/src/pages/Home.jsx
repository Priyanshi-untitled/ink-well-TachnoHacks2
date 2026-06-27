import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import PostCard from '../components/PostCard.jsx';
import api from '../utils/api.js';
import './Home.css';

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (query) params.search = query;
      const { data } = await api.get('/posts', { params });
      setPosts(data.posts);
      setTotalPages(data.pages);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, query]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(search);
    setPage(1);
  };

  const clearSearch = () => { setSearch(''); setQuery(''); setPage(1); };

  return (
    <main>
      <section className="home-hero">
        <div className="container">
          <p className="home-hero__eyebrow">A place to write and read</p>
          <h1 className="home-hero__headline">
            Ideas worth<br />
            <em>remembering.</em>
          </h1>
          <div className="home-hero__actions">
            {user ? (
              <Link to="/write" className="btn btn--primary btn--lg">Write a post</Link>
            ) : (
              <>
                <Link to="/register" className="btn btn--primary btn--lg">Start writing</Link>
                <Link to="/login" className="btn btn--secondary btn--lg">Sign in</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="home-feed">
        <div className="container">
          <div className="home-feed__header">
            <h2 className="home-feed__title">
              {query ? `Results for "${query}"` : 'Latest posts'}
            </h2>
            <form className="home-search" onSubmit={handleSearch}>
              <input
                type="search"
                className="home-search__input"
                placeholder="Search posts…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="home-search__btn" aria-label="Search">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M10.5 10.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
              {query && (
                <button type="button" className="home-search__clear" onClick={clearSearch}>
                  Clear
                </button>
              )}
            </form>
          </div>

          {loading ? (
            <div className="page-loader"><span className="loader" /></div>
          ) : posts.length === 0 ? (
            <div className="home-empty">
              <p>No posts found{query ? ` for "${query}"` : ''}.</p>
              {user && !query && <Link to="/write" className="btn btn--primary" style={{ marginTop: 16 }}>Write the first one</Link>}
            </div>
          ) : (
            <div className="post-grid">
              {posts.map((post) => <PostCard key={post._id} post={post} />)}
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn--secondary btn--sm"
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
              >
                ← Previous
              </button>
              <span className="pagination__info">{page} / {totalPages}</span>
              <button
                className="btn btn--secondary btn--sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page === totalPages}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
