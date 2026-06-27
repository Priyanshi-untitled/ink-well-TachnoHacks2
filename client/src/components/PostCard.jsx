import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import './PostCard.css';

export default function PostCard({ post }) {
  const { slug, title, excerpt, tags, author, createdAt, readTime, coverImage } = post;

  return (
    <article className="post-card">
      {coverImage && (
        <Link to={`/post/${slug}`} className="post-card__cover-link">
          <img src={coverImage} alt={title} className="post-card__cover" loading="lazy" />
        </Link>
      )}
      <div className="post-card__body">
        {tags?.length > 0 && (
          <div className="post-card__tags">
            {tags.slice(0, 2).map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        )}
        <h2 className="post-card__title">
          <Link to={`/post/${slug}`}>{title}</Link>
        </h2>
        <p className="post-card__excerpt">{excerpt}</p>
        <footer className="post-card__footer">
          <div className="post-card__author">
            <span className="post-card__avatar">{author?.name?.[0]?.toUpperCase()}</span>
            <span className="post-card__author-name">{author?.name}</span>
          </div>
          <div className="post-card__meta">
            <span>{format(new Date(createdAt), 'MMM d, yyyy')}</span>
            <span className="post-card__dot" />
            <span>{readTime} min read</span>
          </div>
        </footer>
      </div>
    </article>
  );
}
