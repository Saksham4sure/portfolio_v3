import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';
import { SITE_PROFILE, applyPageSeo } from '../lib/seo.js';

const EMPTY_PROJECT = {
  title: '',
  slug: '',
  category: '',
  role: '',
  client: '',
  year: '',
  summary: '',
  description: '',
  challenge: '',
  solution: '',
  highlights: '',
  techStack: '',
  imageUrl: '',
  imagePublicId: '',
  gallery: [],
  liveUrl: '',
  repoUrl: '',
  status: 'published',
  seoTitle: '',
  seoDescription: '',
  order: 0,
  featured: false,
};

const INPUT_CLASS =
  'w-full rounded-lg border border-[#3E3A38] bg-[#141517] px-3.5 py-2.5 text-sm text-[#F2EFE9] placeholder:text-[#8E8983] outline-none transition-colors focus:border-[#DC6C57]';

const LABEL_CLASS = 'block font-mono text-[10px] tracking-[0.12em] text-[#A6A19B] uppercase';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const DETAIL_SCHEMA_FIELDS = [
  'category',
  'role',
  'client',
  'year',
  'challenge',
  'solution',
  'highlights',
  'gallery',
];

function getDroppedDetailFields(payload, saved) {
  return DETAIL_SCHEMA_FIELDS.filter((field) => {
    if (!saved || !Object.hasOwn(saved, field)) return true;
    const expected = payload[field];
    const actual = saved[field];
    if (typeof expected === 'string' && expected.trim() && !actual) return true;
    if (Array.isArray(expected) && expected.length > 0 && (!Array.isArray(actual) || actual.length === 0)) {
      return true;
    }
    return false;
  });
}

function previewSlug(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminPage() {
  const { user, loading, login, logout, refreshAuth } = useAuth();
  const [authForm, setAuthForm] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [editingId, setEditingId] = useState(null);
  const [panelError, setPanelError] = useState('');
  const [panelNotice, setPanelNotice] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  useEffect(() => {
    applyPageSeo({
      title: `Admin Workspace — ${SITE_PROFILE.name}`,
      description: `Private admin workspace for ${SITE_PROFILE.name}.`,
      path: '/admin',
      robots: 'noindex, nofollow, noarchive',
      schema: null,
    });
  }, []);

  const handleApiError = useCallback(
    (err, fallback) => {
      if (err?.status === 401) {
        refreshAuth();
      }
      setPanelNotice('');
      setPanelError(err?.message || fallback);
    },
    [refreshAuth]
  );

  const loadDashboardData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setPanelError('');
    try {
      const [projRes, msgRes] = await Promise.all([
        api.projects.listAdmin().catch(() => api.projects.list()),
        api.contact.list(),
      ]);
      setProjects(projRes.projects || []);
      setMessages(msgRes.messages || []);
    } catch (err) {
      handleApiError(err, 'Failed to load dashboard data');
    }
  }, [user, handleApiError]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      await login({ email: authForm.email, password: authForm.password });
      setAuthForm({ email: '', password: '' });
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const validateImageFile = (file) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setPanelError('Only PNG, JPEG, WebP, or AVIF images are allowed.');
      return false;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setPanelError('Image exceeds the 5 MB upload limit.');
      return false;
    }
    return true;
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !validateImageFile(file)) return;

    setUploadingImage(true);
    setPanelError('');
    try {
      const uploaded = await api.projects.uploadImage(file);
      setProjectForm((prev) => ({
        ...prev,
        imageUrl: uploaded.imageUrl,
        imagePublicId: uploaded.imagePublicId || '',
      }));
    } catch (err) {
      handleApiError(err, 'Cloudinary image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !validateImageFile(file)) return;
    if (projectForm.gallery.length >= 6) {
      setPanelError('Gallery cannot exceed 6 images.');
      return;
    }

    setUploadingGallery(true);
    setPanelError('');
    try {
      const uploaded = await api.projects.uploadImage(file);
      setProjectForm((prev) => ({
        ...prev,
        gallery: [
          ...prev.gallery,
          {
            imageUrl: uploaded.imageUrl,
            imagePublicId: uploaded.imagePublicId || '',
            caption: '',
          },
        ].slice(0, 6),
      }));
    } catch (err) {
      handleApiError(err, 'Cloudinary gallery upload failed');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAddGalleryUrlRow = () => {
    if (projectForm.gallery.length >= 6) {
      setPanelError('Gallery cannot exceed 6 images.');
      return;
    }
    setProjectForm((prev) => ({
      ...prev,
      gallery: [...prev.gallery, { imageUrl: '', imagePublicId: '', caption: '' }],
    }));
  };

  const handleGalleryChange = (idx, field, value) => {
    setProjectForm((prev) => ({
      ...prev,
      gallery: prev.gallery.map((item, i) => {
        if (i !== idx) return item;
        if (field === 'imageUrl') {
          return {
            ...item,
            imageUrl: value,
            imagePublicId: value ? item.imagePublicId : '',
          };
        }
        return { ...item, [field]: value };
      }),
    }));
  };

  const handleRemoveGalleryItem = (idx) => {
    setProjectForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSavingProject(true);
    setPanelError('');
    setPanelNotice('');
    try {
      const payload = {
        ...projectForm,
        order: Number(projectForm.order) || 0,
        highlights: projectForm.highlights
          .split(/\r?\n/)
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 8),
        techStack: projectForm.techStack
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 12),
        gallery: projectForm.gallery
          .filter((item) => item?.imageUrl?.trim())
          .slice(0, 6)
          .map((item) => ({
            imageUrl: item.imageUrl.trim(),
            imagePublicId: item.imagePublicId || '',
            caption: (item.caption || '').trim(),
          })),
      };
      const res = editingId
        ? await api.projects.update(editingId, payload)
        : await api.projects.create(payload);
      const saved = res.project;

      if (editingId) {
        setProjects((prev) =>
          prev.map((item) => (item._id === editingId ? saved : item))
        );
      } else {
        setProjects((prev) => [saved, ...prev]);
      }

      const droppedFields = getDroppedDetailFields(payload, saved);
      if (droppedFields.length > 0) {
        // Keep form state intact and switch to edit mode so retrying updates instead of duplicating.
        if (!editingId && saved?._id) {
          setEditingId(saved._id);
        }
        setPanelError(
          `Saved base project "${saved?.title || payload.title}", but the backend did not persist: ${droppedFields.join(', ')}. Restart or redeploy the backend server with the latest schema and save again.`
        );
        return;
      }

      setPanelNotice(
        editingId
          ? `Updated "${saved.title}" and its detail page.`
          : `Created "${saved.title}" — ready at /projects/${saved.slug}.`
      );
      setEditingId(null);
      setProjectForm(EMPTY_PROJECT);
    } catch (err) {
      handleApiError(err, 'Failed to save project');
    } finally {
      setSavingProject(false);
    }
  };

  const handleStartEdit = (project) => {
    setEditingId(project._id);
    setPanelError('');
    setPanelNotice('');
    setProjectForm({
      title: project.title || '',
      slug: project.slug || '',
      category: project.category || '',
      role: project.role || '',
      client: project.client || '',
      year: project.year || '',
      summary: project.summary || '',
      description: project.description || '',
      challenge: project.challenge || '',
      solution: project.solution || '',
      highlights: Array.isArray(project.highlights) ? project.highlights.join('\n') : '',
      techStack: Array.isArray(project.techStack) ? project.techStack.join(', ') : '',
      imageUrl: project.imageUrl || '',
      imagePublicId: project.imagePublicId || '',
      gallery: Array.isArray(project.gallery)
        ? project.gallery.map((g) => ({
            imageUrl: g?.imageUrl || '',
            imagePublicId: g?.imagePublicId || '',
            caption: g?.caption || '',
          }))
        : [],
      liveUrl: project.liveUrl || '',
      repoUrl: project.repoUrl || '',
      status: project.status === 'draft' ? 'draft' : 'published',
      seoTitle: project.seoTitle || '',
      seoDescription: project.seoDescription || '',
      order: Number.isFinite(project.order) ? project.order : 0,
      featured: Boolean(project.featured),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setProjectForm(EMPTY_PROJECT);
    setPanelNotice('');
  };

  const handleDeleteProject = async (id) => {
    setPanelError('');
    setPanelNotice('');
    try {
      await api.projects.remove(id);
      setProjects((prev) => prev.filter((item) => item._id !== id));
      if (editingId === id) handleCancelEdit();
    } catch (err) {
      handleApiError(err, 'Failed to delete project');
    }
  };

  const handleToggleRead = async (msg) => {
    try {
      const res = await api.contact.markRead(msg._id, !msg.isRead);
      setMessages((prev) => prev.map((item) => (item._id === msg._id ? res.data : item)));
    } catch (err) {
      handleApiError(err, 'Failed to update message');
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await api.contact.remove(id);
      setMessages((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      handleApiError(err, 'Failed to delete message');
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-6 pb-20 pt-28 font-mono text-xs tracking-[0.14em] text-[#B8B3AD] uppercase">
        Checking session...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-6 pb-20 pt-28">
        <div className="rounded-2xl border border-[#3E3A38] bg-[#191A1D] p-7 sm:p-8">
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#DC6C57] uppercase">
            Secured Admin Portal &middot; 24h Session
          </p>
          <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#F2EFE9]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#B8B3AD]">
            Sign in with your administrator credentials configured in server environment settings.
            Sessions automatically expire after 24 hours.
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.12em] text-[#B8B3AD] uppercase">
                Admin Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={authForm.email}
                onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="admin@example.com"
                className={`mt-1.5 ${INPUT_CLASS}`}
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] tracking-[0.12em] text-[#B8B3AD] uppercase">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={authForm.password}
                onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Enter admin password"
                className={`mt-1.5 ${INPUT_CLASS}`}
              />
            </div>

            {authError && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3.5 py-2 text-xs text-rose-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full cursor-pointer rounded-lg bg-[#DC6C57] py-3 font-mono text-[11px] font-medium tracking-[0.16em] text-[#141517] uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {authBusy ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const computedSlug = previewSlug(projectForm.slug || projectForm.title);

  return (
    <main className="mx-auto max-w-[1440px] px-6 pb-20 pt-28 sm:px-10 md:px-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3E3A38] pb-6">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#DC6C57] uppercase">
            Admin Workspace &middot; 24h HTTP-Only Cookie
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F2EFE9] sm:text-3xl">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 font-mono text-[11px] text-[#A6A19B]">
            {user.email} &bull; Role: {user.role}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="cursor-pointer rounded-lg border border-[#3E3A38] bg-[#18191B] px-4 py-2 font-mono text-[11px] tracking-[0.12em] text-[#F2EFE9] uppercase transition-colors hover:border-[#DC6C57] hover:text-[#DC6C57]"
        >
          Sign Out
        </button>
      </div>

      {panelError && (
        <p className="mt-6 rounded-lg border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-xs text-rose-300">
          {panelError}
        </p>
      )}
      {panelNotice && (
        <p className="mt-6 rounded-lg border border-[#DC6C57]/40 bg-[#DC6C57]/10 px-4 py-3 text-xs text-[#F2EFE9]">
          {panelNotice}
        </p>
      )}

      {user.role !== 'admin' ? (
        <p className="mt-8 rounded-xl border border-[#3E3A38] bg-[#191A1D] p-6 text-sm text-[#B8B3AD]">
          Signed in with standard user role. Admin role is required to manage projects and inbox.
        </p>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <section className="space-y-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#F2EFE9]">
                {editingId ? 'Edit Project & Case Study' : 'Add Project & Case Study'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="cursor-pointer font-mono text-[10.5px] tracking-[0.12em] text-[#A6A19B] uppercase hover:text-[#F2EFE9]"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form
              onSubmit={handleSaveProject}
              className="space-y-5 rounded-2xl border border-[#3E3A38] bg-[#191A1D] p-6"
            >
              {/* Core Card Fields */}
              <div className="space-y-3.5">
                <p className="font-mono text-[10px] tracking-[0.16em] text-[#DC6C57] uppercase">
                  01 // Card &amp; Core Info
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Title *</label>
                    <input
                      type="text"
                      required
                      value={projectForm.title}
                      onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="Project Title"
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>
                      Slug {computedSlug ? `(/projects/${computedSlug})` : '(auto)'}
                    </label>
                    <input
                      type="text"
                      value={projectForm.slug}
                      onChange={(e) => setProjectForm((p) => ({ ...p, slug: e.target.value }))}
                      placeholder="custom-url-slug (optional)"
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Card Summary *</label>
                  <textarea
                    rows={2}
                    required
                    maxLength={280}
                    value={projectForm.summary}
                    onChange={(e) => setProjectForm((p) => ({ ...p, summary: e.target.value }))}
                    placeholder="Short summary (shown on project card & detail hero)"
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Tech Stack (comma-separated, max 12)</label>
                  <input
                    type="text"
                    value={projectForm.techStack}
                    onChange={(e) => setProjectForm((p) => ({ ...p, techStack: e.target.value }))}
                    placeholder="React, GSAP, Node.js, MongoDB"
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>
              </div>

              {/* Cover Media */}
              <div className="space-y-2.5 rounded-xl border border-[#3E3A38] bg-[#141517] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#B8B3AD] uppercase">
                    Cover Preview Media (Cloudinary &middot; Max 5 MB)
                  </span>
                  <label className="cursor-pointer rounded-md border border-[#DC6C57]/60 bg-[#DC6C57]/15 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#F2EFE9] uppercase transition-colors hover:bg-[#DC6C57]/25">
                    {uploadingImage ? 'Uploading...' : 'Upload Cover'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      disabled={uploadingImage}
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <input
                  type="url"
                  value={projectForm.imageUrl}
                  onChange={(e) =>
                    setProjectForm((p) => ({
                      ...p,
                      imageUrl: e.target.value,
                      imagePublicId: e.target.value ? p.imagePublicId : '',
                    }))
                  }
                  placeholder="https://res.cloudinary.com/... (auto-filled after upload or paste HTTPS URL)"
                  className={INPUT_CLASS}
                />

                {projectForm.imageUrl && (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#191A1D] p-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={projectForm.imageUrl}
                        alt="Preview"
                        className="h-12 w-16 shrink-0 rounded object-cover"
                      />
                      <span className="truncate font-mono text-[10px] text-[#A6A19B]">
                        {projectForm.imagePublicId ? 'Cloudinary Asset Ready' : 'External Image URL'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setProjectForm((p) => ({ ...p, imageUrl: '', imagePublicId: '' }))
                      }
                      className="shrink-0 cursor-pointer font-mono text-[10px] tracking-[0.12em] text-rose-400 uppercase hover:text-rose-300"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Live URL</label>
                  <input
                    type="url"
                    value={projectForm.liveUrl}
                    onChange={(e) => setProjectForm((p) => ({ ...p, liveUrl: e.target.value }))}
                    placeholder="https://example.com (optional)"
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Source Code URL</label>
                  <input
                    type="url"
                    value={projectForm.repoUrl}
                    onChange={(e) => setProjectForm((p) => ({ ...p, repoUrl: e.target.value }))}
                    placeholder="https://github.com/... (optional)"
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>
              </div>

              {/* Detail Page Case Study Fields */}
              <div className="space-y-4 border-t border-white/[0.08] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[#DC6C57] uppercase">
                    02 // Project Detail Page Content
                  </p>
                  <span className="font-mono text-[9.5px] text-[#8E8983]">
                    Shown when clicking &ldquo;Details&rdquo;
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className={LABEL_CLASS}>Category</label>
                    <input
                      type="text"
                      value={projectForm.category}
                      onChange={(e) => setProjectForm((p) => ({ ...p, category: e.target.value }))}
                      placeholder="Web Platform"
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Role</label>
                    <input
                      type="text"
                      value={projectForm.role}
                      onChange={(e) => setProjectForm((p) => ({ ...p, role: e.target.value }))}
                      placeholder="Full-Stack Dev"
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Client</label>
                    <input
                      type="text"
                      value={projectForm.client}
                      onChange={(e) => setProjectForm((p) => ({ ...p, client: e.target.value }))}
                      placeholder="Independent"
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Year</label>
                    <input
                      type="text"
                      value={projectForm.year}
                      onChange={(e) => setProjectForm((p) => ({ ...p, year: e.target.value }))}
                      placeholder="2026"
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Overview Narrative (separate paragraphs with a blank line for scroll reveal)
                  </label>
                  <textarea
                    rows={5}
                    value={projectForm.description}
                    onChange={(e) => setProjectForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Write the project story, goals, and product vision. Separate paragraphs with Enter for word-by-word scroll illumination..."
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>The Challenge (optional)</label>
                    <textarea
                      rows={3}
                      value={projectForm.challenge}
                      onChange={(e) => setProjectForm((p) => ({ ...p, challenge: e.target.value }))}
                      placeholder="Key constraints or technical problems solved..."
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Architecture &amp; Solution (optional)</label>
                    <textarea
                      rows={3}
                      value={projectForm.solution}
                      onChange={(e) => setProjectForm((p) => ({ ...p, solution: e.target.value }))}
                      placeholder="How the architecture and motion were engineered..."
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Key Highlights &amp; Outcomes (one per line, max 8)
                  </label>
                  <textarea
                    rows={3}
                    value={projectForm.highlights}
                    onChange={(e) => setProjectForm((p) => ({ ...p, highlights: e.target.value }))}
                    placeholder={'60fps GSAP scroll choreography\nSub-100ms API caching\nCloudinary asset lifecycle cleanup'}
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>

                {/* Detail Page Gallery Media */}
                <div className="space-y-3 rounded-xl border border-[#3E3A38] bg-[#141517] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-[0.14em] text-[#B8B3AD] uppercase">
                      Detail Gallery Frames ({projectForm.gallery.length}/6)
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer rounded-md border border-[#DC6C57]/60 bg-[#DC6C57]/15 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#F2EFE9] uppercase transition-colors hover:bg-[#DC6C57]/25">
                        {uploadingGallery ? 'Uploading...' : 'Upload Frame'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif"
                          disabled={uploadingGallery || projectForm.gallery.length >= 6}
                          onChange={handleGalleryUpload}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        disabled={projectForm.gallery.length >= 6}
                        onClick={handleAddGalleryUrlRow}
                        className="cursor-pointer rounded-md border border-[#3E3A38] bg-[#191A1D] px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#B8B3AD] uppercase hover:border-[#F2EFE9] hover:text-[#F2EFE9] disabled:opacity-40"
                      >
                        + Add URL
                      </button>
                    </div>
                  </div>

                  {projectForm.gallery.length > 0 && (
                    <div className="space-y-2.5">
                      {projectForm.gallery.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col gap-2 rounded-lg border border-white/[0.08] bg-[#191A1D] p-2.5 sm:flex-row sm:items-center"
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={`Gallery ${idx + 1}`}
                              className="h-12 w-16 shrink-0 rounded object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded border border-dashed border-[#3E3A38] font-mono text-[9px] text-[#8E8983]">
                              #{idx + 1}
                            </div>
                          )}

                          <div className="grid flex-1 gap-2 sm:grid-cols-2">
                            <input
                              type="url"
                              value={item.imageUrl}
                              onChange={(e) => handleGalleryChange(idx, 'imageUrl', e.target.value)}
                              placeholder="https://res.cloudinary.com/..."
                              className={INPUT_CLASS}
                            />
                            <input
                              type="text"
                              maxLength={160}
                              value={item.caption}
                              onChange={(e) => handleGalleryChange(idx, 'caption', e.target.value)}
                              placeholder="Frame caption (optional)"
                              className={INPUT_CLASS}
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryItem(idx)}
                            className="shrink-0 cursor-pointer self-end font-mono text-[10px] tracking-[0.12em] text-rose-400 uppercase hover:text-rose-300 sm:self-center"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>SEO Title Override (optional)</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={projectForm.seoTitle}
                    onChange={(e) => setProjectForm((p) => ({ ...p, seoTitle: e.target.value }))}
                    placeholder="Custom search engine title (defaults to project title)"
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Visibility Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm((p) => ({ ...p, status: e.target.value }))}
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  >
                    <option value="published">Published (Public &amp; Sitemap)</option>
                    <option value="draft">Draft (Hidden from Public &amp; Google)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>SEO Meta Description (optional, max 160 chars recommended)</label>
                  <input
                    type="text"
                    maxLength={300}
                    value={projectForm.seoDescription}
                    onChange={(e) => setProjectForm((p) => ({ ...p, seoDescription: e.target.value }))}
                    placeholder="Custom Google search snippet description (defaults to summary)"
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#F2EFE9]">
                  <input
                    type="checkbox"
                    checked={projectForm.featured}
                    onChange={(e) => setProjectForm((p) => ({ ...p, featured: e.target.checked }))}
                    className="accent-[#DC6C57]"
                  />
                  Featured project
                </label>

                <label className="flex items-center gap-2 font-mono text-[10.5px] text-[#A6A19B] uppercase">
                  Order
                  <input
                    type="number"
                    value={projectForm.order}
                    onChange={(e) => setProjectForm((p) => ({ ...p, order: e.target.value }))}
                    className="w-16 rounded-lg border border-[#3E3A38] bg-[#141517] px-2.5 py-1 text-xs text-[#F2EFE9] outline-none focus:border-[#DC6C57]"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProject || uploadingImage || uploadingGallery}
                className="cursor-pointer rounded-lg bg-[#DC6C57] px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#141517] uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {savingProject
                  ? 'Saving...'
                  : editingId
                    ? 'Update Project'
                    : 'Create Project'}
              </button>
            </form>
          </section>

          <section className="space-y-10 lg:col-span-5">
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#F2EFE9]">
                Archived Projects ({projects.length})
              </h2>
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#3E3A38] bg-[#191A1D] p-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-[#F2EFE9]">{project.title}</p>
                      {project.status === 'draft' && (
                        <span className="rounded border border-amber-500/50 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[8.5px] tracking-[0.12em] text-amber-300 uppercase">
                          Draft
                        </span>
                      )}
                      {project.featured && (
                        <span className="rounded border border-[#DC6C57]/50 px-1.5 py-0.5 font-mono text-[8.5px] tracking-[0.12em] text-[#DC6C57] uppercase">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#B8B3AD]">{project.summary}</p>
                    <p className="mt-1.5 font-mono text-[9.5px] text-[#8E8983]">
                      /projects/{project.slug}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2 font-mono text-[10.5px] uppercase">
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-[#DC6C57] transition-colors hover:text-[#F2EFE9]"
                      >
                        <span>Detail</span>
                        <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className="h-2.5 w-2.5">
                          <path
                            d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="square"
                          />
                        </svg>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(project)}
                        className="cursor-pointer text-[#F2EFE9] transition-colors hover:text-[#DC6C57]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project._id)}
                        className="cursor-pointer text-rose-400 transition-colors hover:text-rose-300"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#F2EFE9]">
                Contact Inbox ({messages.length})
              </h2>
              {messages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#3E3A38] p-6 text-xs text-[#A6A19B]">
                  No inquiries submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <article
                      key={msg._id}
                      className={`rounded-xl border p-4 ${
                        msg.isRead
                          ? 'border-[#3E3A38] bg-[#191A1D]'
                          : 'border-[#DC6C57]/55 bg-[#1D1E22]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-[#F2EFE9]">
                            {msg.subject || 'Portfolio Inquiry'}
                          </p>
                          <p className="text-xs text-[#A6A19B]">
                            {msg.name} &lt;{msg.email}&gt;
                          </p>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[10.5px] uppercase">
                          <button
                            type="button"
                            onClick={() => handleToggleRead(msg)}
                            className="cursor-pointer text-[#F2EFE9] underline decoration-[#DC6C57] underline-offset-4 hover:text-[#DC6C57]"
                          >
                            {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg._id)}
                            className="cursor-pointer text-rose-400 hover:text-rose-300"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-[#B8B3AD]">{msg.message}</p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
