import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

const EMPTY_PROJECT = {
  title: '',
  summary: '',
  description: '',
  techStack: '',
  imageUrl: '',
  imagePublicId: '',
  liveUrl: '',
  repoUrl: '',
  order: 0,
  featured: false,
};

const INPUT_CLASS =
  'w-full rounded-lg border border-[#3E3A38] bg-[#141517] px-3.5 py-2.5 text-sm text-[#F2EFE9] placeholder:text-[#8E8983] outline-none transition-colors focus:border-[#DC6C57]';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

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
  const [savingProject, setSavingProject] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleApiError = useCallback(
    (err, fallback) => {
      if (err?.status === 401) {
        refreshAuth();
      }
      setPanelError(err?.message || fallback);
    },
    [refreshAuth]
  );

  const loadDashboardData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setPanelError('');
    try {
      const [projRes, msgRes] = await Promise.all([
        api.projects.list(),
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

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setPanelError('Only PNG, JPEG, WebP, or AVIF images are allowed.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setPanelError('Image exceeds the 5 MB upload limit.');
      return;
    }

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

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSavingProject(true);
    setPanelError('');
    try {
      const payload = {
        ...projectForm,
        order: Number(projectForm.order) || 0,
        techStack: projectForm.techStack
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      };
      if (editingId) {
        const res = await api.projects.update(editingId, payload);
        setProjects((prev) =>
          prev.map((item) => (item._id === editingId ? res.project : item))
        );
        setEditingId(null);
      } else {
        const res = await api.projects.create(payload);
        setProjects((prev) => [res.project, ...prev]);
      }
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
    setProjectForm({
      title: project.title || '',
      summary: project.summary || '',
      description: project.description || '',
      techStack: Array.isArray(project.techStack) ? project.techStack.join(', ') : '',
      imageUrl: project.imageUrl || '',
      imagePublicId: project.imagePublicId || '',
      liveUrl: project.liveUrl || '',
      repoUrl: project.repoUrl || '',
      order: Number.isFinite(project.order) ? project.order : 0,
      featured: Boolean(project.featured),
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setProjectForm(EMPTY_PROJECT);
  };

  const handleDeleteProject = async (id) => {
    setPanelError('');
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

      {user.role !== 'admin' ? (
        <p className="mt-8 rounded-xl border border-[#3E3A38] bg-[#191A1D] p-6 text-sm text-[#B8B3AD]">
          Signed in with standard user role. Admin role is required to manage projects and inbox.
        </p>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#F2EFE9]">
                {editingId ? 'Edit Project' : 'Add Project'}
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
              className="space-y-4 rounded-2xl border border-[#3E3A38] bg-[#191A1D] p-6"
            >
              <input
                type="text"
                required
                value={projectForm.title}
                onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Project Title"
                className={INPUT_CLASS}
              />
              <textarea
                rows={2}
                required
                value={projectForm.summary}
                onChange={(e) => setProjectForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Short summary (shown on project card)"
                className={INPUT_CLASS}
              />
              <textarea
                rows={3}
                value={projectForm.description}
                onChange={(e) => setProjectForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Detailed description (shown in Learn More modal, optional)"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={projectForm.techStack}
                onChange={(e) => setProjectForm((p) => ({ ...p, techStack: e.target.value }))}
                placeholder="Tech stack (comma-separated, e.g. React, GSAP, Node.js)"
                className={INPUT_CLASS}
              />

              {/* Cloudinary Image Upload + HTTPS URL */}
              <div className="space-y-2.5 rounded-xl border border-[#3E3A38] bg-[#141517] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#B8B3AD] uppercase">
                    Project Preview Media (Cloudinary &middot; Max 5 MB)
                  </span>
                  <label className="cursor-pointer rounded-md border border-[#DC6C57]/60 bg-[#DC6C57]/15 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#F2EFE9] uppercase transition-colors hover:bg-[#DC6C57]/25">
                    {uploadingImage ? 'Uploading...' : 'Upload to Cloudinary'}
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
                <input
                  type="url"
                  value={projectForm.liveUrl}
                  onChange={(e) => setProjectForm((p) => ({ ...p, liveUrl: e.target.value }))}
                  placeholder="Live URL (optional)"
                  className={INPUT_CLASS}
                />
                <input
                  type="url"
                  value={projectForm.repoUrl}
                  onChange={(e) => setProjectForm((p) => ({ ...p, repoUrl: e.target.value }))}
                  placeholder="Source Code URL (optional)"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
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
                disabled={savingProject || uploadingImage}
                className="cursor-pointer rounded-lg bg-[#DC6C57] px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#141517] uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {savingProject
                  ? 'Saving...'
                  : editingId
                    ? 'Update Project'
                    : 'Create Project'}
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="font-mono text-xs tracking-[0.14em] text-[#A6A19B] uppercase">
                Archived Projects ({projects.length})
              </h3>
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#3E3A38] bg-[#191A1D] p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-[#F2EFE9]">{project.title}</p>
                      {project.featured && (
                        <span className="rounded border border-[#DC6C57]/50 px-1.5 py-0.5 font-mono text-[8.5px] tracking-[0.12em] text-[#DC6C57] uppercase">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#B8B3AD]">{project.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 font-mono text-[10.5px] uppercase">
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
              ))}
            </div>
          </section>

          <section className="space-y-4">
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
          </section>
        </div>
      )}
    </main>
  );
}
