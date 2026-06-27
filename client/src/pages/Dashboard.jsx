import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.jsx';
import api from '../utils/api.js';
import './Dashboard.css';

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profile, setProfile] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/posts/mine')
      .then(({ data }) => setPosts(data.posts))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/posts/${id}`);
      setPosts((p) => p.filter((post) => post._id !== id));
      toast.success('Post deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/me', profile);
      updateUser(data.user);
      setEditingProfile(false);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="dashboard">
      <div className="container">
        <div className="dashboard__layout">
          {/* Sidebar */}
          <aside className="dashboard__sidebar">
            <div className="profile-card">
              <div className="profile-card__avatar">{user?.name?.[0]?.toUpperCase()}</div>
              {editingProfile ? (
                <form className="profile-form" onSubmit={handleProfileSave}>
                  <input
                    className="field__input"
                    placeholder="Your name"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                  <textarea
                    className="field__input field__textarea profile-form__bio"
                    placeholder="Short bio…"
                    value={profile.bio}
                    onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                    maxLength={200}
                  />
                  <div className="profile-form__actions">
                    <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEditingProfile(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h2 className="profile-card__name">{user?.name}</h2>
                  <p className="profile-card__email">{user?.email}</p>
                  {user?.bio && <p className="profile-card__bio">{user.bio}</p>}
                  <button className="btn btn--secondary btn--sm" style={{ marginTop: 16 }} onClick={() => setEditingProfile(true)}>
                    Edit profile
                  </button>
                </>
              )}
            </div>

            <div className="dashboard__stats">
              <div className="stat">
                <span className="stat__value">{posts.length}</span>
                <span className="stat__label">Posts</span>
              </div>
              <div className="stat">
                <span className="stat__value">{posts.reduce((acc, p) => acc + p.readTime, 0)}</span>
                <span className="stat__label">Min written</span>
              </div>
            </div>
          </aside>

          {/* Main */}
          <div className="dashboard__main">
            <div className="dashboard__main-header">
              <h1 className="dashboard__title">My posts</h1>
              <Link to="/write" className="btn btn--primary btn--sm">+ New post</Link>
            </div>

            {loading ? (
              <div className="page-loader"><span className="loader" /></div>
            ) : posts.length === 0 ? (
              <div className="home-empty">
                <p>You haven't written anything yet.</p>
                <Link to="/write" className="btn btn--primary" style={{ marginTop: 16 }}>Write your first post</Link>
              </div>
            ) : (
              <div className="post-list">
                {posts.map((post) => (
                  <div key={post._id} className="post-row">
                    <div className="post-row__main">
                      <h3 className="post-row__title">
                        <Link to={`/post/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p className="post-row__meta">
                        {format(new Date(post.createdAt), 'MMM d, yyyy')} · {post.readTime} min read
                        {post.tags?.length > 0 && (
                          <span className="post-row__tags">
                            {post.tags.slice(0, 3).map((t) => <span key={t} className="tag">{t}</span>)}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="post-row__actions">
                      <Link to={`/edit/${post._id}`} className="btn btn--secondary btn--sm">Edit</Link>
                      <button className="btn btn--danger btn--sm" onClick={() => handleDelete(post._id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
