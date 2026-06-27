import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api.js';
import './Editor.css';

const INITIAL = { title: '', excerpt: '', content: '', coverImage: '', tags: '' };

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEditing);

  useEffect(() => {
    if (!isEditing) return;
    api.get(`/posts/mine`).then(({ data }) => {
      const post = data.posts.find((p) => p._id === id);
      if (!post) { navigate('/dashboard'); return; }
      setForm({
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage || '',
        tags: post.tags?.join(', ') || '',
      });
    }).catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [id, isEditing, navigate]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.excerpt.trim()) e.excerpt = 'Excerpt is required';
    if (form.excerpt.length > 300) e.excerpt = 'Excerpt must be under 300 characters';
    if (!form.content.trim()) e.content = 'Content is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    };

    try {
      if (isEditing) {
        await api.put(`/posts/${id}`, payload);
        toast.success('Post updated');
      } else {
        await api.post('/posts', payload);
        toast.success('Post published');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loader"><span className="loader" /></div>;

  const wordCount = form.content.trim() ? form.content.trim().split(/\s+/).length : 0;

  return (
    <main className="editor-page">
      <div className="container--narrow">
        <div className="editor-header">
          <h1 className="editor-header__title">{isEditing ? 'Edit post' : 'New post'}</h1>
          <p className="editor-header__sub">{wordCount} words · ~{Math.max(1, Math.ceil(wordCount / 200))} min read</p>
        </div>

        <form className="editor-form" onSubmit={handleSubmit} noValidate>
          <div className={`field ${errors.title ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              type="text"
              className="field__input"
              placeholder="The post title…"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
            />
            {errors.title && <p className="field__error">{errors.title}</p>}
            <p className="field__hint">{form.title.length}/120</p>
          </div>

          <div className={`field ${errors.excerpt ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="excerpt">Excerpt</label>
            <textarea
              id="excerpt"
              name="excerpt"
              className="field__input field__textarea field__textarea--sm"
              placeholder="A short summary that appears in the feed…"
              value={form.excerpt}
              onChange={handleChange}
              maxLength={300}
            />
            {errors.excerpt && <p className="field__error">{errors.excerpt}</p>}
            <p className="field__hint">{form.excerpt.length}/300</p>
          </div>

          <div className={`field ${errors.content ? 'field--error' : ''}`}>
            <label className="field__label" htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              className="field__input field__textarea field__textarea--lg"
              placeholder="Write your post here… Use double line breaks to separate paragraphs."
              value={form.content}
              onChange={handleChange}
            />
            {errors.content && <p className="field__error">{errors.content}</p>}
          </div>

          <div className="field">
            <label className="field__label" htmlFor="coverImage">Cover image URL <span className="field__optional">(optional)</span></label>
            <input
              id="coverImage"
              name="coverImage"
              type="url"
              className="field__input"
              placeholder="https://…"
              value={form.coverImage}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tags">Tags <span className="field__optional">(optional, comma-separated)</span></label>
            <input
              id="tags"
              name="tags"
              type="text"
              className="field__input"
              placeholder="technology, design, writing"
              value={form.tags}
              onChange={handleChange}
            />
          </div>

          <div className="editor-actions">
            <button type="button" className="btn btn--secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? (isEditing ? 'Saving…' : 'Publishing…') : (isEditing ? 'Save changes' : 'Publish post')}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
