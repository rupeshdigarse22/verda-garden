import { useMemo, useState } from 'react';
import { Bookmark, Heart, MessageSquarePlus, Users } from 'lucide-react';
import { PLANTS } from '../data/plants';
import { CommunityPost } from '../types/garden';

interface CommunityViewProps {
  posts: CommunityPost[];
  savedPostIds: string[];
  onCreatePost: (post: CommunityPost) => void;
  onToggleSave: (postId: string) => void;
  onToggleLike: (postId: string) => void;
}

const CATEGORIES: Array<'All' | CommunityPost['category'] | 'Saved'> = [
  'All',
  'Tip',
  'Progress',
  'Harvest',
  'Question',
  'Saved',
];

export function CommunityView({
  posts,
  savedPostIds,
  onCreatePost,
  onToggleSave,
  onToggleLike,
}: CommunityViewProps) {
  const [filter, setFilter] = useState<'All' | CommunityPost['category'] | 'Saved'>('All');
  const [showComposer, setShowComposer] = useState(false);

  const [author, setAuthor] = useState('You (Local Gardener)');
  const [category, setCategory] = useState<CommunityPost['category']>('Progress');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [plantTag, setPlantTag] = useState('Cherry Tomato');

  const visiblePosts = useMemo(() => {
    return posts.filter((p) => {
      if (filter === 'Saved') return savedPostIds.includes(p.id);
      if (filter !== 'All' && p.category !== filter) return false;
      return true;
    });
  }, [posts, filter, savedPostIds]);

  function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author: author.trim() || 'Local Gardener',
      authorLevel: 'Beginner',
      category,
      title: title.trim(),
      body: body.trim(),
      plantTag: plantTag || undefined,
      createdAtLabel: 'Just now (Local sample)',
      likes: 1,
      likedByMe: true,
    };
    onCreatePost(newPost);
    setTitle('');
    setBody('');
    setShowComposer(false);
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            <Users size={14} /> Garden Community
          </div>
          <h1 className="page-title">Tips, harvest logs & seasonal notes</h1>
          <p className="page-lead">
            Learn practical tricks from fellow growers, bookmark tips for later, and draft your own progress note locally.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => setShowComposer((v) => !v)}>
          <MessageSquarePlus size={16} /> {showComposer ? 'Close Composer' : 'Create Sample Post'}
        </button>
      </div>

      <div className="demo-banner">
        <Users size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Local Community Demo:</strong> Posts, likes, and saved tips are stored in your browser so you can test sharing and bookmarking without signing into an external account.
        </div>
      </div>

      {showComposer && (
        <form onSubmit={handlePublish} className="card card-sage stack-md" aria-label="Create community post">
          <h2 className="section-title">Share a Garden Note or Tip</h2>
          <div className="grid-3" style={{ gap: 12 }}>
            <div>
              <label htmlFor="post-author" className="field-label">
                Display name
              </label>
              <input
                id="post-author"
                type="text"
                className="input"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="post-category" className="field-label">
                Category
              </label>
              <select
                id="post-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as CommunityPost['category'])}
              >
                <option value="Progress">Progress</option>
                <option value="Tip">Tip</option>
                <option value="Harvest">Harvest</option>
                <option value="Question">Question</option>
              </select>
            </div>

            <div>
              <label htmlFor="post-plant" className="field-label">
                Plant tag
              </label>
              <select
                id="post-plant"
                className="select"
                value={plantTag}
                onChange={(e) => setPlantTag(e.target.value)}
              >
                <option value="">General garden</option>
                {PLANTS.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="post-title" className="field-label">
              Headline
            </label>
            <input
              id="post-title"
              type="text"
              className="input"
              required
              placeholder="e.g., First snap pea blossoms opened this morning!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="post-body" className="field-label">
              Your note or tip
            </label>
            <textarea
              id="post-body"
              className="textarea"
              rows={3}
              required
              placeholder="Share what worked, spacing notes, or a question for the community..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <div className="row-wrap">
            <button type="submit" className="btn btn-primary">
              Publish Sample Post
            </button>
          </div>
        </form>
      )}

      <div className="chip-group" role="tablist" aria-label="Filter community posts">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip ${filter === cat ? 'is-selected' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
            {cat === 'Saved' ? ` (${savedPostIds.length})` : ''}
          </button>
        ))}
      </div>

      {visiblePosts.length === 0 ? (
        <div className="empty-state">
          <Bookmark size={28} color="var(--green-700)" style={{ margin: '0 auto 6px' }} />
          <h3>{filter === 'Saved' ? 'No saved tips yet' : 'No posts in this category'}</h3>
          <p>
            {filter === 'Saved'
              ? 'Click "Save Tip" on any community post to build your personal quick-reference notebook.'
              : 'Be the first to share a note in this category.'}
          </p>
          {filter === 'Saved' && (
            <button type="button" className="btn btn-soft" onClick={() => setFilter('All')}>
              Browse all posts
            </button>
          )}
        </div>
      ) : (
        <div className="grid-2">
          {visiblePosts.map((post) => {
            const isSaved = savedPostIds.includes(post.id);
            return (
              <article key={post.id} className="card stack-sm">
                <div className="row-between" style={{ flexWrap: 'wrap' }}>
                  <div className="row-wrap" style={{ gap: 6 }}>
                    <span className="pill pill-green">{post.category}</span>
                    {post.plantTag && <span className="pill">{post.plantTag}</span>}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{post.createdAtLabel}</span>
                </div>

                <h2 style={{ fontSize: '1.1rem', lineHeight: 1.3 }}>{post.title}</h2>
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>{post.body}</p>

                <div className="row-between" style={{ marginTop: 'auto', paddingTop: 10 }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    <strong>{post.author}</strong> · {post.authorLevel}
                  </div>
                  <div className="row-wrap" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${post.likedByMe ? 'btn-soft' : ''}`}
                      onClick={() => onToggleLike(post.id)}
                      aria-pressed={Boolean(post.likedByMe)}
                    >
                      <Heart size={14} /> {post.likes}
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${isSaved ? 'btn-primary' : ''}`}
                      onClick={() => onToggleSave(post.id)}
                      aria-pressed={isSaved}
                    >
                      <Bookmark size={14} /> {isSaved ? 'Saved' : 'Save Tip'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
