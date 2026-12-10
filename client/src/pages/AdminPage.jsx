import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../lib/api.js';

const EMPTY_PROJECT = {
  title: '',
  summary: '',
  techStack: '',
  liveUrl: '',
  repoUrl: '',
  featured: false,
};

export default function AdminPage() {
  const { user, hasUsers, loading, login, register, logout } = useAuth();
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [panelError, setPanelError] = useState('');
  const [savingProject, setSavingProject] = useState(false);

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
      setPanelError(err.message || 'Failed to load dashboard data');
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (hasUsers) {
        await login({ email: authForm.email, password: authForm.password });
      } else {
        await register(authForm);
      }
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setSavingProject(true);
    setPanelError('');
    try {
      const payload = {
        ...projectForm,
        techStack: projectForm.techStack
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      };
      const res = await api.projects.create(payload);
      setProjects((prev) => [res.project, ...prev]);
      setProjectForm(EMPTY_PROJECT);
    } catch (err) {
      setPanelError(err.message || 'Failed to create item');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id) => {
    setPanelError('');
    try {
      await api.projects.remove(id);
      setProjects((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setPanelError(err.message || 'Failed to delete item');
    }
  };

  const handleToggleRead = async (msg) => {
    try {
      const res = await api.contact.markRead(msg._id, !msg.isRead);
      setMessages((prev) => prev.map((item) => (item._id === msg._id ? res.data : item)));
    } catch (err) {
      setPanelError(err.message || 'Failed to update message');
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await api.contact.remove(id);
      setMessages((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setPanelError(err.message || 'Failed to delete message');
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20 text-sm text-[#242F5D]/70">
        Checking session...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-6 py-20">
        <div className="border border-[#242F5D]/20 bg-white p-8">
          <p className="text-[11px] font-medium tracking-[0.2em] text-[#242F5D]/65 uppercase">
            JWT + bcrypt Auth
          </p>
          <h1 className="mt-2 text-2xl font-medium tracking-tight text-[#242F5D]">
            {hasUsers ? 'Admin Sign In' : 'Create Initial Admin'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#242F5D]/75">
            {hasUsers
              ? 'Sign in with your administrator credentials.'
              : 'No users exist yet. The first account created automatically becomes admin.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {!hasUsers && (
              <div>
                <label className="block text-xs font-medium text-[#242F5D]">Name</label>
                <input
                  type="text"
                  required
                  value={authForm.name}
                  onChange={(e) => setAuthForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Administrator"
                  className="mt-1.5 w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#242F5D]">Email</label>
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="admin@example.com"
                className="mt-1.5 w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#242F5D]">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={authForm.password}
                onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Minimum 8 characters"
                className="mt-1.5 w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
              />
            </div>

            {authError && (
              <p className="border border-rose-500/30 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full cursor-pointer bg-[#242F5D] py-3 text-xs font-medium tracking-[0.16em] text-white uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {authBusy ? 'Please wait...' : hasUsers ? 'Sign In' : 'Create Admin Account'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-14 sm:px-10 md:px-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242F5D]/15 pb-6">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-[#242F5D]/65 uppercase">
            Admin Workspace
          </p>
          <h1 className="mt-1 text-2xl font-medium text-[#242F5D]">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-xs text-[#242F5D]/70">
            {user.email} &bull; Role: {user.role}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="cursor-pointer border border-[#242F5D]/40 px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#242F5D] uppercase transition-colors hover:bg-[#242F5D] hover:text-white"
        >
          Sign Out
        </button>
      </div>

      {panelError && (
        <p className="mt-6 border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {panelError}
        </p>
      )}

      {user.role !== 'admin' ? (
        <p className="mt-8 border border-[#242F5D]/15 p-6 text-sm text-[#242F5D]/80">
          Signed in with standard user role. Admin role is required to manage selections and inbox.
        </p>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <section className="space-y-6">
            <h2 className="text-lg font-medium text-[#242F5D]">Add Selection Entry</h2>
            <form
              onSubmit={handleCreateProject}
              className="space-y-4 border border-[#242F5D]/20 bg-white p-6"
            >
              <input
                type="text"
                required
                value={projectForm.title}
                onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Title"
                className="w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
              />
              <textarea
                rows={2}
                required
                value={projectForm.summary}
                onChange={(e) => setProjectForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Short summary"
                className="w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
              />
              <input
                type="text"
                value={projectForm.techStack}
                onChange={(e) => setProjectForm((p) => ({ ...p, techStack: e.target.value }))}
                placeholder="Tags (comma-separated, e.g. Cyprus, Sea View, Villa)"
                className="w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="url"
                  value={projectForm.liveUrl}
                  onChange={(e) => setProjectForm((p) => ({ ...p, liveUrl: e.target.value }))}
                  placeholder="Live URL (optional)"
                  className="w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
                />
                <input
                  type="url"
                  value={projectForm.repoUrl}
                  onChange={(e) => setProjectForm((p) => ({ ...p, repoUrl: e.target.value }))}
                  placeholder="Reference URL (optional)"
                  className="w-full border border-[#242F5D]/25 bg-white px-3.5 py-2.5 text-sm text-[#242F5D] outline-none focus:border-[#242F5D]"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#242F5D]">
                <input
                  type="checkbox"
                  checked={projectForm.featured}
                  onChange={(e) => setProjectForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="accent-[#242F5D]"
                />
                Featured entry
              </label>
              <button
                type="submit"
                disabled={savingProject}
                className="cursor-pointer bg-[#242F5D] px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-white uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {savingProject ? 'Saving...' : 'Create Entry'}
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-[#242F5D]/80">
                Existing Entries ({projects.length})
              </h3>
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="flex items-start justify-between gap-4 border border-[#242F5D]/15 bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#242F5D]">{project.title}</p>
                    <p className="mt-1 text-xs text-[#242F5D]/70">{project.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(project._id)}
                    className="shrink-0 cursor-pointer text-xs font-medium text-rose-600 transition-colors hover:text-rose-800"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-medium text-[#242F5D]">
              Contact Inbox ({messages.length})
            </h2>
            {messages.length === 0 ? (
              <p className="border border-dashed border-[#242F5D]/20 p-6 text-xs text-[#242F5D]/70">
                No inquiries submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <article
                    key={msg._id}
                    className={`border p-4 ${
                      msg.isRead
                        ? 'border-[#242F5D]/15 bg-white'
                        : 'border-[#242F5D]/40 bg-[#242F5D]/[0.03]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-[#242F5D]">
                          {msg.subject || 'Portfolio Inquiry'}
                        </p>
                        <p className="text-xs text-[#242F5D]/70">
                          {msg.name} &lt;{msg.email}&gt;
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => handleToggleRead(msg)}
                          className="cursor-pointer font-medium text-[#242F5D] underline underline-offset-4"
                        >
                          {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg._id)}
                          className="cursor-pointer text-rose-600 hover:text-rose-800"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#242F5D]/85">{msg.message}</p>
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
