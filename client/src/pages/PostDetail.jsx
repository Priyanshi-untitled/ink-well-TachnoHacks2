import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.jsx';
import api from '../utils/api.js';
import './PostDetail.css';

export default function PostDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api.get(`/posts/${slug}`)
      .then(({ data }) => setPost(data.post))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      toast.success('Post deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
      setDeleting(false);
    }
  };

  if (loading) return <div className="page-loader"><span className="loader" /></div>;
  if (!post) return null;

  const isAuthor = user?.id === post.author?._id;

  return (
    <main className="post-detail">
      <div className="container--narrow">
        <div className="post-detail__header">
          {post.tags?.length > 0 && (
            <div className="post-detail__tags">
              {post.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
          )}
          <h1 className="post-detail__title">{post.title}</h1>
          <p className="post-detail__excerpt">{post.excerpt}</p>

          <div className="post-detail__byline">
            <div className="post-detail__author">
              <span className="post-card__avatar post-detail__avatar">{post.author?.name?.[0]?.toUpperCase()}</span>
              <div>
                <p className="post-detail__author-name">{post.author?.name}</p>
                <p className="post-detail__date">
                  {format(new Date(post.createdAt), 'MMMM d, yyyy')} · {post.readTime} min read
                </p>
              </div>
            </div>
            {isAuthor && (
              <div className="post-detail__actions">
                <Link to={`/edit/${post._id}`} className="btn btn--secondary btn--sm">Edit</Link>
                <button className="btn btn--danger btn--sm" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            )}
          </div>
        </div>

        {post.coverImage && (
          <img src={post.coverImage} alt={post.title} className="post-detail__cover" />
        )}

        <div
          className="post-detail__content"
          dangerouslySetInnerHTML={{ __html: formatContent(post.content) }}
        />

        <footer className="post-detail__footer">
          <Link to="/" className="btn btn--secondary">← Back to posts</Link>
        </footer>
      </div>
    </main>
  );
}

// Basic content formatter — preserves paragraphs and line breaks
function formatContent(text) {
  return text
    .split('\n\n')
    .map((p) => `<p>${p.replace(/\n/g, '<br />')}</p>`)
    .join('');
}
