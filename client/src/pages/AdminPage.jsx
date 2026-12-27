import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SkillImageCropperModal from '../components/SkillImageCropperModal.jsx';
import StarMark from '../components/StarMark.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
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
  'w-full border border-[rgba(233,229,221,0.16)] bg-[#090909] px-3.5 py-2.5 font-sans text-sm text-[#E9E5DD] placeholder:text-[#77736D] outline-none transition-colors focus:border-[#C46B42]';

const LABEL_CLASS = 'block font-mono text-[10px] tracking-[0.14em] text-[#AAA69E] uppercase';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const DETAIL_SCHEMA_FIELDS = ['category', 'role', 'client', 'year', 'challenge', 'solution', 'highlights', 'gallery'];

function getDroppedDetailFields(payload, saved) {
  return DETAIL_SCHEMA_FIELDS.filter((field) => {
    if (!saved || !Object.hasOwn(saved, field)) return true;
    const expected = payload[field];
    const actual = saved[field];
    if (typeof expected === 'string' && expected.trim() && !actual) return true;
    if (Array.isArray(expected) && expected.length > 0 && (!Array.isArray(actual) || actual.length === 0)) return true;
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

function cloneSiteDraft(site) {
  return {
    brandName: site.brandName || 'SAKSHAM®',
    fullName: site.fullName || 'Saksham Shrestha',
    role: site.role || '',
    location: site.location || '',
    timezone: site.timezone || 'Asia/Kathmandu',
    coordinates: site.coordinates || '',
    availability: {
      label: site.availability?.label || '',
    },
    hero: {
      headlineLinesText: (site.hero?.headlineLines || []).join('\n'),
      intro: site.hero?.intro || '',
      portraitUrl: site.hero?.portraitUrl || '',
      portraitPublicId: site.hero?.portraitPublicId || '',
    },
    manifesto: {
      statement: site.manifesto?.statement || '',
      marqueeText: site.manifesto?.marqueeText || '',
    },
    skills: {
      subtitle: site.skills?.subtitle || '',
      categories: (site.skills?.categories || []).map((c, idx) => ({
        id: c.id || '',
        index: c.index || String(idx + 1).padStart(2, '0'),
        title: c.title || '',
        meta: c.meta || '',
        description: c.description || '',
        imageUrl: c.imageUrl || '',
        imagePublicId: c.imagePublicId || '',
        items: Array.isArray(c.items) ? c.items : [],
      })),
    },
    about: {
      bioParagraphsText: (site.about?.bioParagraphs || []).join('\n\n'),
      philosophy: site.about?.philosophy || '',
    },
    experiments: {
      description: site.experiments?.description || '',
      promptPhrase: site.experiments?.promptPhrase || '',
    },
    contact: {
      headlineLinesText: (site.contact?.headlineLines || []).join('\n'),
      intro: site.contact?.intro || '',
      email: site.contact?.email || '',
    },
    socials: (site.socials || []).map((s) => ({
      name: s.name || '',
      url: s.url || '',
    })),
    seo: {
      title: site.seo?.title || '',
      description: site.seo?.description || '',
      keywordsText: (site.seo?.keywords || []).join(', '),
    },
  };
}

export default function AdminPage() {
  const { user, loading, login, logout, refreshAuth } = useAuth();
  const { site, setSiteSettings } = useSite();

  const [activeTab, setActiveTab] = useState('projects');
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

  const [siteDraft, setSiteDraft] = useState(() => cloneSiteDraft(site));
  const [savingSite, setSavingSite] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [uploadingSkillIdx, setUploadingSkillIdx] = useState(-1);
  const [skillCropTarget, setSkillCropTarget] = useState(null);

  useEffect(() => {
    setSiteDraft(cloneSiteDraft(site));
  }, [site]);

  useEffect(() => {
    applyPageSeo({
      title: `Admin Console — ${SITE_PROFILE.name}`,
      description: `Private admin workspace for ${SITE_PROFILE.name}.`,
      path: '/admin',
      robots: 'noindex, nofollow, noarchive',
      schema: null,
    });
  }, []);

  const handleApiError = useCallback(
    (err, fallback) => {
      if (err?.status === 401) refreshAuth();
      setPanelNotice('');
      setPanelError(err?.message || fallback);
    },
    [refreshAuth]
  );

  const loadDashboardData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setPanelError('');
    try {
      const [projRes, msgRes, siteRes] = await Promise.all([
        api.projects.listAdmin().catch(() => api.projects.list()),
        api.contact.list(),
        api.site.get().catch(() => null),
      ]);
      setProjects(projRes.projects || []);
      setMessages(msgRes.messages || []);
      if (siteRes?.settings) {
        setSiteSettings(siteRes.settings);
      }
    } catch (err) {
      handleApiError(err, 'Failed to load dashboard data');
    }
  }, [user, handleApiError, setSiteSettings]);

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
      setProjectForm((p) => ({ ...p, imageUrl: uploaded.imageUrl, imagePublicId: uploaded.imagePublicId || '' }));
    } catch (err) {
      handleApiError(err, 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePortraitUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !validateImageFile(file)) return;
    setUploadingPortrait(true);
    setPanelError('');
    try {
      const uploaded = await api.projects.uploadImage(file);
      setSiteDraft((p) => ({
        ...p,
        hero: { ...p.hero, portraitUrl: uploaded.imageUrl, portraitPublicId: uploaded.imagePublicId || '' },
      }));
    } catch (err) {
      handleApiError(err, 'Portrait upload failed');
    } finally {
      setUploadingPortrait(false);
    }
  };

  const handleSkillImageSelect = (idx, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setPanelError('Only PNG, JPEG, WebP, or AVIF images are allowed.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setPanelError('Source image exceeds the 20 MB cropper limit.');
      return;
    }
    setPanelError('');
    setSkillCropTarget({
      idx,
      file,
      imageUrl: '',
      title: siteDraft.skills.categories[idx]?.title || `Skill ${idx + 1}`,
    });
  };

  const handleOpenExistingSkillCrop = (idx) => {
    const cat = siteDraft.skills.categories[idx];
    if (!cat?.imageUrl) return;
    setPanelError('');
    setSkillCropTarget({
      idx,
      file: null,
      imageUrl: cat.imageUrl,
      title: cat.title || `Skill ${idx + 1}`,
    });
  };

  const handleConfirmSkillCrop = async (croppedFile) => {
    const target = skillCropTarget;
    if (!target || !croppedFile) return;
    setUploadingSkillIdx(target.idx);
    setPanelError('');
    try {
      const uploaded = await api.projects.uploadImage(croppedFile);
      setSiteDraft((p) => ({
        ...p,
        skills: {
          ...p.skills,
          categories: p.skills.categories.map((c, i) =>
            i === target.idx
              ? { ...c, imageUrl: uploaded.imageUrl, imagePublicId: uploaded.imagePublicId || '' }
              : c
          ),
        },
      }));
      setSkillCropTarget(null);
      setPanelNotice(`Cropped & uploaded image for "${target.title}". Save site content to publish.`);
    } catch (err) {
      handleApiError(err, 'Skill image upload failed');
      throw err;
    } finally {
      setUploadingSkillIdx(-1);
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
      setProjectForm((p) => ({
        ...p,
        gallery: [...p.gallery, { imageUrl: uploaded.imageUrl, imagePublicId: uploaded.imagePublicId || '', caption: '' }].slice(0, 6),
      }));
    } catch (err) {
      handleApiError(err, 'Gallery upload failed');
    } finally {
      setUploadingGallery(false);
    }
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
        highlights: projectForm.highlights.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 8),
        techStack: projectForm.techStack.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12),
        gallery: projectForm.gallery
          .filter((item) => item?.imageUrl?.trim())
          .slice(0, 6)
          .map((item) => ({
            imageUrl: item.imageUrl.trim(),
            imagePublicId: item.imagePublicId || '',
            caption: (item.caption || '').trim(),
          })),
      };
      const res = editingId ? await api.projects.update(editingId, payload) : await api.projects.create(payload);
      const saved = res.project;
      if (editingId) setProjects((prev) => prev.map((it) => (it._id === editingId ? saved : it)));
      else setProjects((prev) => [saved, ...prev]);

      const dropped = getDroppedDetailFields(payload, saved);
      if (dropped.length > 0) {
        if (!editingId && saved?._id) setEditingId(saved._id);
        setPanelError(`Base project saved, but backend did not persist: ${dropped.join(', ')}.`);
        return;
      }

      setPanelNotice(editingId ? `Updated "${saved.title}".` : `Created "${saved.title}" (/projects/${saved.slug}).`);
      setEditingId(null);
      setProjectForm(EMPTY_PROJECT);
    } catch (err) {
      handleApiError(err, 'Failed to save project');
    } finally {
      setSavingProject(false);
    }
  };

  const handleStartEdit = (project) => {
    setActiveTab('projects');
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
        ? project.gallery.map((g) => ({ imageUrl: g?.imageUrl || '', imagePublicId: g?.imagePublicId || '', caption: g?.caption || '' }))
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

  const handleDeleteProject = async (id) => {
    setPanelError('');
    setPanelNotice('');
    try {
      await api.projects.remove(id);
      setProjects((prev) => prev.filter((item) => item._id !== id));
      if (editingId === id) {
        setEditingId(null);
        setProjectForm(EMPTY_PROJECT);
      }
      setPanelNotice('Project deleted.');
    } catch (err) {
      handleApiError(err, 'Failed to delete project');
    }
  };

  const handleToggleRead = async (msg) => {
    try {
      const res = await api.contact.markRead(msg._id, !msg.isRead);
      setMessages((prev) => prev.map((it) => (it._id === msg._id ? res.data : it)));
    } catch (err) {
      handleApiError(err, 'Failed to update message');
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await api.contact.remove(id);
      setMessages((prev) => prev.filter((it) => it._id !== id));
    } catch (err) {
      handleApiError(err, 'Failed to delete message');
    }
  };

  const handleSaveSite = async (e) => {
    e.preventDefault();
    setSavingSite(true);
    setPanelError('');
    setPanelNotice('');
    try {
      const payload = {
        brandName: siteDraft.brandName,
        fullName: siteDraft.fullName,
        role: siteDraft.role,
        location: siteDraft.location,
        timezone: siteDraft.timezone,
        coordinates: siteDraft.coordinates,
        availability: {
          isAvailable: Boolean(site.availability?.isAvailable),
          label: siteDraft.availability.label,
          note: site.availability?.note || '',
        },
        hero: {
          eyebrow: site.hero?.eyebrow || '',
          headlineLines: siteDraft.hero.headlineLinesText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
          intro: siteDraft.hero.intro,
          archiveTag: '',
          portraitUrl: siteDraft.hero.portraitUrl,
          portraitPublicId: siteDraft.hero.portraitPublicId,
          portraitAlt: site.hero?.portraitAlt || '',
        },
        manifesto: {
          eyebrow: site.manifesto?.eyebrow || '',
          statement: siteDraft.manifesto.statement,
          paragraphs: [],
          marqueeText: siteDraft.manifesto.marqueeText,
        },
        skills: {
          eyebrow: site.skills?.eyebrow || '',
          title: site.skills?.title || '',
          subtitle: siteDraft.skills.subtitle,
          categories: siteDraft.skills.categories
            .filter((c) => c.title.trim())
            .slice(0, 12)
            .map((c, i) => ({
              id: c.id || `skill-${i + 1}`,
              index: c.index.trim() || String(i + 1).padStart(2, '0'),
              title: c.title.trim(),
              meta: (c.meta || '').trim(),
              description: c.description.trim(),
              imageUrl: (c.imageUrl || '').trim(),
              imagePublicId: (c.imageUrl || '').trim() ? c.imagePublicId || '' : '',
              items: Array.isArray(c.items) ? c.items : [],
            })),
        },
        about: {
          eyebrow: site.about?.eyebrow || '',
          title: '',
          headline: '',
          bioParagraphs: siteDraft.about.bioParagraphsText.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
          philosophy: siteDraft.about.philosophy,
          technicalInterests: [],
          personalInterests: [],
          journey: [],
        },
        experiments: {
          eyebrow: site.experiments?.eyebrow || '',
          title: site.experiments?.title || '',
          description: siteDraft.experiments.description,
          promptPhrase: siteDraft.experiments.promptPhrase,
        },
        contact: {
          eyebrow: site.contact?.eyebrow || '',
          headlineLines: siteDraft.contact.headlineLinesText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
          intro: siteDraft.contact.intro,
          email: siteDraft.contact.email,
          topics: site.contact?.topics || [],
          responseNote: site.contact?.responseNote || '',
        },
        socials: siteDraft.socials.filter((s) => s.name.trim() && s.url.trim()),
        seo: {
          title: siteDraft.seo.title,
          description: siteDraft.seo.description,
          keywords: siteDraft.seo.keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
          ogImageUrl: site.seo?.ogImageUrl || '',
        },
      };
      const res = await api.site.update(payload);
      if (res?.settings) {
        setSiteSettings(res.settings);
      }
      setPanelNotice('Site content saved and published live across the archive.');
    } catch (err) {
      handleApiError(err, 'Failed to save site content');
    } finally {
      setSavingSite(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-[1680px] px-5 pb-20 pt-28 font-mono text-xs tracking-[0.16em] text-[#AAA69E] uppercase sm:px-8 md:px-10">
        Verifying session...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-5 pb-24 pt-32">
        <div className="border border-[rgba(233,229,221,0.16)] bg-[#111110] p-7 sm:p-9">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#C46B42] uppercase">
            <StarMark className="h-3 w-3 shrink-0" />
            <span>Digital Archive // Restricted Access</span>
          </p>
          <h1 className="font-display mt-2 text-4xl tracking-[0.01em] text-[#E9E5DD] uppercase">
            Admin Console
          </h1>
          <p className="mt-2 font-sans text-xs leading-relaxed text-[#AAA69E]">
            Sign in with administrator credentials configured in server environment settings.
            Sessions use 24-hour HTTP-only cookies.
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-7 space-y-5">
            <div>
              <label className={LABEL_CLASS}>Admin Email</label>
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
              <label className={LABEL_CLASS}>Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={authForm.password}
                onChange={(e) => setAuthForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Enter password"
                className={`mt-1.5 ${INPUT_CLASS}`}
              />
            </div>

            {authError && (
              <p className="border border-rose-500/40 bg-rose-950/30 px-3.5 py-2 font-mono text-[11px] text-rose-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full cursor-pointer border border-[#C46B42] bg-[#C46B42] py-3 font-mono text-[11px] font-medium tracking-[0.18em] text-[#090909] uppercase transition-colors hover:bg-[#E9E5DD] hover:border-[#E9E5DD] disabled:opacity-60"
            >
              {authBusy ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const computedSlug = previewSlug(projectForm.slug || projectForm.title);

  return (
    <main className="mx-auto max-w-[1680px] px-5 pb-24 pt-28 text-[#E9E5DD] sm:px-8 md:px-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(233,229,221,0.14)] pb-6">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#C46B42] uppercase">
            <StarMark className="h-3 w-3 shrink-0" />
            <span>Digital Archive // CMS Workspace</span>
          </p>
          <h1 className="font-display mt-1.5 text-4xl tracking-[0.01em] text-[#E9E5DD] uppercase sm:text-5xl">
            {user.name}
          </h1>
          <p className="mt-1 font-mono text-[10.5px] text-[#77736D]">
            {user.email} · ROLE: {user.role.toUpperCase()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/"
            className="border border-[rgba(233,229,221,0.18)] px-4 py-2 font-mono text-[10.5px] tracking-[0.14em] text-[#AAA69E] uppercase transition-colors hover:border-[#E9E5DD] hover:text-[#E9E5DD]"
          >
            View Live ↗
          </Link>
          <button
            type="button"
            onClick={logout}
            className="cursor-pointer border border-[rgba(233,229,221,0.18)] px-4 py-2 font-mono text-[10.5px] tracking-[0.14em] text-[#E9E5DD] uppercase transition-colors hover:border-[#C46B42] hover:text-[#C46B42]"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-px border border-[rgba(233,229,221,0.12)] bg-[rgba(233,229,221,0.12)]">
        {[
          { id: 'projects', label: `01 / Projects (${projects.length})` },
          { id: 'site', label: '02 / Site Content & Profile' },
          { id: 'messages', label: `03 / Inbox (${unreadCount} new / ${messages.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setPanelError('');
              setPanelNotice('');
            }}
            className={`cursor-pointer px-5 py-3 font-mono text-[10.5px] tracking-[0.15em] uppercase transition-colors ${
              activeTab === tab.id
                ? 'bg-[#C46B42] text-[#090909]'
                : 'bg-[#111110] text-[#AAA69E] hover:bg-[#171715] hover:text-[#E9E5DD]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {panelError && (
        <p className="mt-6 border border-rose-500/40 bg-rose-950/30 px-4 py-3 font-mono text-[11px] text-rose-200">
          {panelError}
        </p>
      )}
      {panelNotice && (
        <p className="mt-6 border border-[#C46B42]/60 bg-[#C46B42]/12 px-4 py-3 font-mono text-[11px] text-[#E9E5DD]">
          {panelNotice}
        </p>
      )}

      {/* TAB 1: PROJECTS */}
      {activeTab === 'projects' && (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <section className="space-y-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-condensed text-2xl font-semibold tracking-[0.02em] uppercase">
                {editingId ? 'Edit Archive Entry' : 'New Archive Entry'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setProjectForm(EMPTY_PROJECT);
                  }}
                  className="cursor-pointer font-mono text-[10px] tracking-[0.14em] text-[#AAA69E] uppercase hover:text-[#C46B42]"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form
              onSubmit={handleSaveProject}
              className="space-y-5 border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Title *</label>
                  <input
                    type="text"
                    required
                    value={projectForm.title}
                    onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug {computedSlug ? `(/projects/${computedSlug})` : ''}</label>
                  <input
                    type="text"
                    value={projectForm.slug}
                    onChange={(e) => setProjectForm((p) => ({ ...p, slug: e.target.value }))}
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Summary *</label>
                <textarea
                  rows={2}
                  required
                  maxLength={280}
                  value={projectForm.summary}
                  onChange={(e) => setProjectForm((p) => ({ ...p, summary: e.target.value }))}
                  className={`mt-1.5 ${INPUT_CLASS}`}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Tech Stack (comma-separated, max 12)</label>
                <input
                  type="text"
                  value={projectForm.techStack}
                  onChange={(e) => setProjectForm((p) => ({ ...p, techStack: e.target.value }))}
                  className={`mt-1.5 ${INPUT_CLASS}`}
                />
              </div>

              <div className="space-y-3 border border-[rgba(233,229,221,0.12)] bg-[#171715] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#AAA69E] uppercase">
                    Cover Image (Cloudinary · max 5 MB)
                  </span>
                  <label className="cursor-pointer border border-[#C46B42] bg-[#C46B42]/15 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#E9E5DD] uppercase hover:bg-[#C46B42] hover:text-[#090909]">
                    {uploadingImage ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" disabled={uploadingImage} onChange={handleImageUpload} className="sr-only" />
                  </label>
                </div>
                <input
                  type="url"
                  value={projectForm.imageUrl}
                  onChange={(e) => setProjectForm((p) => ({ ...p, imageUrl: e.target.value, imagePublicId: e.target.value ? p.imagePublicId : '' }))}
                  placeholder="https://res.cloudinary.com/..."
                  className={INPUT_CLASS}
                />
                {projectForm.imageUrl && (
                  <div className="flex items-center justify-between gap-3">
                    <img src={projectForm.imageUrl} alt="Cover preview" className="h-12 w-20 object-cover border border-[rgba(233,229,221,0.12)]" />
                    <button
                      type="button"
                      onClick={() => setProjectForm((p) => ({ ...p, imageUrl: '', imagePublicId: '' }))}
                      className="cursor-pointer font-mono text-[10px] text-rose-300 uppercase"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Live URL</label>
                  <input type="url" value={projectForm.liveUrl} onChange={(e) => setProjectForm((p) => ({ ...p, liveUrl: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Repository URL</label>
                  <input type="url" value={projectForm.repoUrl} onChange={(e) => setProjectForm((p) => ({ ...p, repoUrl: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
              </div>

              <div className="grid gap-4 border-t border-[rgba(233,229,221,0.1)] pt-4 sm:grid-cols-4">
                <div>
                  <label className={LABEL_CLASS}>Category</label>
                  <input type="text" value={projectForm.category} onChange={(e) => setProjectForm((p) => ({ ...p, category: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Role</label>
                  <input type="text" value={projectForm.role} onChange={(e) => setProjectForm((p) => ({ ...p, role: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Client</label>
                  <input type="text" value={projectForm.client} onChange={(e) => setProjectForm((p) => ({ ...p, client: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Year</label>
                  <input type="text" value={projectForm.year} onChange={(e) => setProjectForm((p) => ({ ...p, year: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Overview Narrative</label>
                <textarea rows={4} value={projectForm.description} onChange={(e) => setProjectForm((p) => ({ ...p, description: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Challenge</label>
                  <textarea rows={3} value={projectForm.challenge} onChange={(e) => setProjectForm((p) => ({ ...p, challenge: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Solution</label>
                  <textarea rows={3} value={projectForm.solution} onChange={(e) => setProjectForm((p) => ({ ...p, solution: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Key Highlights (one per line, max 8)</label>
                <textarea rows={3} value={projectForm.highlights} onChange={(e) => setProjectForm((p) => ({ ...p, highlights: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>

              {/* Gallery */}
              <div className="space-y-3 border border-[rgba(233,229,221,0.12)] bg-[#171715] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#AAA69E] uppercase">
                    Gallery ({projectForm.gallery.length}/6)
                  </span>
                  <div className="flex gap-2">
                    <label className="cursor-pointer border border-[#C46B42] bg-[#C46B42]/15 px-3 py-1 font-mono text-[10px] uppercase hover:bg-[#C46B42] hover:text-[#090909]">
                      {uploadingGallery ? 'Uploading...' : 'Upload Frame'}
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" disabled={uploadingGallery || projectForm.gallery.length >= 6} onChange={handleGalleryUpload} className="sr-only" />
                    </label>
                    <button
                      type="button"
                      onClick={() => setProjectForm((p) => ({ ...p, gallery: [...p.gallery, { imageUrl: '', imagePublicId: '', caption: '' }].slice(0, 6) }))}
                      className="cursor-pointer border border-[rgba(233,229,221,0.2)] px-2.5 py-1 font-mono text-[10px] uppercase"
                    >
                      + URL
                    </button>
                  </div>
                </div>

                {projectForm.gallery.map((g, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
                    <input
                      type="url"
                      value={g.imageUrl}
                      placeholder="Image URL"
                      onChange={(e) =>
                        setProjectForm((p) => ({
                          ...p,
                          gallery: p.gallery.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  imageUrl: e.target.value,
                                  imagePublicId: e.target.value ? item.imagePublicId : '',
                                }
                              : item
                          ),
                        }))
                      }
                      className={INPUT_CLASS}
                    />
                    <input type="text" value={g.caption} placeholder="Caption" onChange={(e) => setProjectForm((p) => ({ ...p, gallery: p.gallery.map((item, i) => (i === idx ? { ...item, caption: e.target.value } : item)) }))} className={INPUT_CLASS} />
                    <button type="button" onClick={() => setProjectForm((p) => ({ ...p, gallery: p.gallery.filter((_, i) => i !== idx) }))} className="cursor-pointer font-mono text-[10px] text-rose-300 uppercase">
                      Del
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 border-t border-[rgba(233,229,221,0.1)] pt-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>SEO Title</label>
                  <input type="text" value={projectForm.seoTitle} onChange={(e) => setProjectForm((p) => ({ ...p, seoTitle: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Status</label>
                  <select value={projectForm.status} onChange={(e) => setProjectForm((p) => ({ ...p, status: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>SEO Description</label>
                  <input type="text" value={projectForm.seoDescription} onChange={(e) => setProjectForm((p) => ({ ...p, seoDescription: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(233,229,221,0.1)] pt-4">
                <label className="flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase">
                  <input type="checkbox" checked={projectForm.featured} onChange={(e) => setProjectForm((p) => ({ ...p, featured: e.target.checked }))} className="accent-[#C46B42]" />
                  Featured
                </label>
                <label className="flex items-center gap-2 font-mono text-[10.5px] text-[#AAA69E] uppercase">
                  Order
                  <input type="number" value={projectForm.order} onChange={(e) => setProjectForm((p) => ({ ...p, order: e.target.value }))} className="w-16 border border-[rgba(233,229,221,0.16)] bg-[#090909] px-2 py-1 text-xs text-[#E9E5DD]" />
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProject || uploadingImage || uploadingGallery}
                className="cursor-pointer border border-[#C46B42] bg-[#C46B42] px-6 py-3 font-mono text-[11px] font-medium tracking-[0.16em] text-[#090909] uppercase hover:bg-[#E9E5DD] hover:border-[#E9E5DD] disabled:opacity-60"
              >
                {savingProject ? 'Saving...' : editingId ? 'Update Project' : 'Create Project'}
              </button>
            </form>
          </section>

          <section className="space-y-4 lg:col-span-5">
            <h2 className="font-condensed text-2xl font-semibold tracking-[0.02em] uppercase">
              Archived Projects ({projects.length})
            </h2>
            <div className="divide-y divide-[rgba(233,229,221,0.12)] border border-[rgba(233,229,221,0.14)] bg-[#111110]">
              {projects.map((project) => (
                <div key={project._id} className="flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-condensed text-xl font-semibold uppercase text-[#E9E5DD]">
                      {project.title}
                    </p>
                    <p className="mt-1 line-clamp-2 font-sans text-xs text-[#AAA69E]">
                      {project.summary}
                    </p>
                    <p className="mt-1.5 font-mono text-[9.5px] text-[#77736D]">
                      /projects/{project.slug} · {project.status || 'published'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 font-mono text-[10px] uppercase">
                    <Link to={`/projects/${project.slug}`} className="text-[#C46B42] hover:text-[#E9E5DD]">
                      View
                    </Link>
                    <button type="button" onClick={() => handleStartEdit(project)} className="cursor-pointer text-[#E9E5DD] hover:text-[#C46B42]">
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDeleteProject(project._id)} className="cursor-pointer text-rose-300 hover:text-rose-200">
                      Del
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: SITE CONTENT & PROFILE CMS */}
      {activeTab === 'site' && (
        <form onSubmit={handleSaveSite} className="mt-10 space-y-10">
          {/* Identity & Availability */}
          <div className="border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6 space-y-4">
            <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
              01 // Identity &amp; Availability
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={LABEL_CLASS}>Brand Mark</label>
                <input type="text" value={siteDraft.brandName} onChange={(e) => setSiteDraft((p) => ({ ...p, brandName: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Full Name</label>
                <input type="text" value={siteDraft.fullName} onChange={(e) => setSiteDraft((p) => ({ ...p, fullName: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Role</label>
                <input type="text" value={siteDraft.role} onChange={(e) => setSiteDraft((p) => ({ ...p, role: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Location</label>
                <input type="text" value={siteDraft.location} onChange={(e) => setSiteDraft((p) => ({ ...p, location: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Coordinates</label>
                <input type="text" value={siteDraft.coordinates} onChange={(e) => setSiteDraft((p) => ({ ...p, coordinates: e.target.value }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Availability Label</label>
                <input type="text" value={siteDraft.availability.label} onChange={(e) => setSiteDraft((p) => ({ ...p, availability: { ...p.availability, label: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
            </div>
          </div>

          {/* Hero */}
          <div className="border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6 space-y-4">
            <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
              02 // Hero Section
            </h2>
            <div>
              <label className={LABEL_CLASS}>Headline Lines (one per line)</label>
              <textarea rows={3} value={siteDraft.hero.headlineLinesText} onChange={(e) => setSiteDraft((p) => ({ ...p, hero: { ...p.hero, headlineLinesText: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Hero Intro Description</label>
              <textarea rows={2} value={siteDraft.hero.intro} onChange={(e) => setSiteDraft((p) => ({ ...p, hero: { ...p.hero, intro: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
            </div>
            <div className="space-y-2 border border-[rgba(233,229,221,0.12)] bg-[#171715] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={LABEL_CLASS}>Portrait Override URL (leave empty to use bundled photo)</span>
                <label className="cursor-pointer border border-[#C46B42] bg-[#C46B42]/15 px-3 py-1 font-mono text-[10px] uppercase hover:bg-[#C46B42] hover:text-[#090909]">
                  {uploadingPortrait ? 'Uploading...' : 'Upload Portrait'}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/avif" disabled={uploadingPortrait} onChange={handlePortraitUpload} className="sr-only" />
                </label>
              </div>
              <input
                type="url"
                value={siteDraft.hero.portraitUrl}
                onChange={(e) => setSiteDraft((p) => ({ ...p, hero: { ...p.hero, portraitUrl: e.target.value, portraitPublicId: e.target.value ? p.hero.portraitPublicId : '' } }))}
                placeholder="Leave blank for default portrait"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Manifesto */}
          <div className="border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6 space-y-4">
            <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
              03 // Manifesto &amp; Marquee
            </h2>
            <div>
              <label className={LABEL_CLASS}>Statement</label>
              <textarea rows={3} value={siteDraft.manifesto.statement} onChange={(e) => setSiteDraft((p) => ({ ...p, manifesto: { ...p.manifesto, statement: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Marquee Statement</label>
              <input type="text" value={siteDraft.manifesto.marqueeText} onChange={(e) => setSiteDraft((p) => ({ ...p, manifesto: { ...p.manifesto, marqueeText: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
            </div>
          </div>

          {/* Skills */}
          <div className="border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
                04 // Skills
              </h2>
              <button
                type="button"
                disabled={siteDraft.skills.categories.length >= 12}
                onClick={() =>
                  setSiteDraft((p) => ({
                    ...p,
                    skills: {
                      ...p.skills,
                      categories: [
                        ...p.skills.categories,
                        {
                          id: `skill-${Date.now()}`,
                          index: String(p.skills.categories.length + 1).padStart(2, '0'),
                          title: 'New Skill',
                          meta: '',
                          description: '',
                          imageUrl: '',
                          imagePublicId: '',
                          items: [],
                        },
                      ],
                    },
                  }))
                }
                className="cursor-pointer border border-[rgba(233,229,221,0.2)] px-3 py-1 font-mono text-[10px] uppercase hover:border-[#C46B42] disabled:cursor-not-allowed disabled:opacity-40"
              >
                + Add Skill
              </button>
            </div>
            <div>
              <label className={LABEL_CLASS}>Section Subtitle</label>
              <input
                type="text"
                value={siteDraft.skills.subtitle}
                onChange={(e) => setSiteDraft((p) => ({ ...p, skills: { ...p.skills, subtitle: e.target.value } }))}
                className={`mt-1.5 ${INPUT_CLASS}`}
              />
            </div>

            {siteDraft.skills.categories.map((cat, idx) => (
              <div key={cat.id || idx} className="space-y-3 border border-[rgba(233,229,221,0.1)] bg-[#171715] p-4">
                <div className="grid gap-3 sm:grid-cols-[88px_1fr_auto] sm:items-end">
                  <div>
                    <label className={LABEL_CLASS}>Number</label>
                    <input
                      type="text"
                      value={cat.index}
                      onChange={(e) =>
                        setSiteDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            categories: p.skills.categories.map((c, i) => (i === idx ? { ...c, index: e.target.value } : c)),
                          },
                        }))
                      }
                      placeholder={String(idx + 1).padStart(2, '0')}
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Skill Name</label>
                    <input
                      type="text"
                      value={cat.title}
                      onChange={(e) =>
                        setSiteDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            categories: p.skills.categories.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c)),
                          },
                        }))
                      }
                      placeholder="Skill name"
                      className={`mt-1.5 ${INPUT_CLASS}`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteDraft((p) => ({
                        ...p,
                        skills: { ...p.skills, categories: p.skills.categories.filter((_, i) => i !== idx) },
                      }))
                    }
                    className="cursor-pointer pb-2.5 font-mono text-[10px] text-rose-300 uppercase hover:text-rose-200"
                  >
                    Remove
                  </button>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Short Right-Side Label (optional)</label>
                  <input
                    type="text"
                    value={cat.meta || ''}
                    placeholder="e.g. Design Systems & React UI"
                    onChange={(e) =>
                      setSiteDraft((p) => ({
                        ...p,
                        skills: {
                          ...p.skills,
                          categories: p.skills.categories.map((c, i) => (i === idx ? { ...c, meta: e.target.value } : c)),
                        },
                      }))
                    }
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Skill Description (shown on View)</label>
                  <textarea
                    rows={3}
                    value={cat.description}
                    placeholder="Describe this skill..."
                    onChange={(e) =>
                      setSiteDraft((p) => ({
                        ...p,
                        skills: {
                          ...p.skills,
                          categories: p.skills.categories.map((c, i) => (i === idx ? { ...c, description: e.target.value } : c)),
                        },
                      }))
                    }
                    className={`mt-1.5 ${INPUT_CLASS}`}
                  />
                </div>

                <div className="space-y-2 border border-[rgba(233,229,221,0.12)] bg-[#111110] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={LABEL_CLASS}>Hover Preview Image (leave blank for default)</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {cat.imageUrl && (
                        <>
                          <button
                            type="button"
                            disabled={uploadingSkillIdx === idx}
                            onClick={() => handleOpenExistingSkillCrop(idx)}
                            className="cursor-pointer border border-[rgba(233,229,221,0.2)] px-2.5 py-1 font-mono text-[10px] text-[#E9E5DD] uppercase hover:border-[#C46B42] hover:text-[#C46B42] disabled:opacity-40"
                          >
                            Crop / Resize
                          </button>
                          <button
                            type="button"
                            disabled={uploadingSkillIdx === idx}
                            onClick={() =>
                              setSiteDraft((p) => ({
                                ...p,
                                skills: {
                                  ...p.skills,
                                  categories: p.skills.categories.map((c, i) =>
                                    i === idx ? { ...c, imageUrl: '', imagePublicId: '' } : c
                                  ),
                                },
                              }))
                            }
                            className="cursor-pointer border border-[rgba(233,229,221,0.2)] px-2.5 py-1 font-mono text-[10px] text-[#AAA69E] uppercase hover:border-rose-400 hover:text-rose-300 disabled:opacity-40"
                          >
                            Clear
                          </button>
                        </>
                      )}
                      <label className="cursor-pointer border border-[#C46B42] bg-[#C46B42]/15 px-3 py-1 font-mono text-[10px] uppercase hover:bg-[#C46B42] hover:text-[#090909]">
                        {uploadingSkillIdx === idx ? 'Uploading...' : 'Upload & Crop'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif"
                          disabled={uploadingSkillIdx === idx}
                          onChange={(e) => handleSkillImageSelect(idx, e)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {cat.imageUrl ? (
                      <div className="h-14 w-14 shrink-0 overflow-hidden border border-[rgba(233,229,221,0.14)] bg-[#171715]">
                        <img src={cat.imageUrl} alt={cat.title || 'Skill preview'} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-dashed border-[rgba(233,229,221,0.16)] font-mono text-[9px] text-[#77736D] uppercase">
                        Auto
                      </div>
                    )}
                    <input
                      type="url"
                      value={cat.imageUrl || ''}
                      onChange={(e) =>
                        setSiteDraft((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            categories: p.skills.categories.map((c, i) =>
                              i === idx
                                ? {
                                    ...c,
                                    imageUrl: e.target.value,
                                    imagePublicId: e.target.value ? c.imagePublicId : '',
                                  }
                                : c
                            ),
                          },
                        }))
                      }
                      placeholder="https://... or upload an image"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* About */}
          <div className="border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6 space-y-4">
            <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
              05 // About &amp; Profile
            </h2>
            <div>
              <label className={LABEL_CLASS}>Biography Paragraphs (separate with blank line)</label>
              <textarea rows={5} value={siteDraft.about.bioParagraphsText} onChange={(e) => setSiteDraft((p) => ({ ...p, about: { ...p.about, bioParagraphsText: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Philosophy Pull-Quote</label>
              <input type="text" value={siteDraft.about.philosophy} onChange={(e) => setSiteDraft((p) => ({ ...p, about: { ...p.about, philosophy: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
            </div>
          </div>

          {/* Experiments, Contact, Socials, SEO */}
          <div className="border border-[rgba(233,229,221,0.14)] bg-[#111110] p-6 space-y-4">
            <h2 className="font-mono text-[11px] tracking-[0.18em] text-[#C46B42] uppercase">
              06 // Experiments, Contact, Socials &amp; SEO
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Lab Phrase</label>
                <input type="text" value={siteDraft.experiments.promptPhrase} onChange={(e) => setSiteDraft((p) => ({ ...p, experiments: { ...p.experiments, promptPhrase: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Lab Description</label>
                <input type="text" value={siteDraft.experiments.description} onChange={(e) => setSiteDraft((p) => ({ ...p, experiments: { ...p.experiments, description: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Contact Email</label>
                <input type="email" value={siteDraft.contact.email} onChange={(e) => setSiteDraft((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Exit Headline Lines (one per line)</label>
                <textarea rows={3} value={siteDraft.contact.headlineLinesText} onChange={(e) => setSiteDraft((p) => ({ ...p, contact: { ...p.contact, headlineLinesText: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Contact Intro</label>
                <textarea rows={2} value={siteDraft.contact.intro} onChange={(e) => setSiteDraft((p) => ({ ...p, contact: { ...p.contact, intro: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
            </div>

            <div className="space-y-2 border-t border-[rgba(233,229,221,0.1)] pt-4">
              <div className="flex items-center justify-between">
                <label className={LABEL_CLASS}>Social Links</label>
                <button
                  type="button"
                  onClick={() => setSiteDraft((p) => ({ ...p, socials: [...p.socials, { name: '', url: '' }] }))}
                  className="cursor-pointer font-mono text-[10px] text-[#C46B42] uppercase"
                >
                  + Add Social
                </button>
              </div>
              {siteDraft.socials.map((s, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto] sm:items-center">
                  <input type="text" placeholder="Name" value={s.name} onChange={(e) => setSiteDraft((p) => ({ ...p, socials: p.socials.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it)) }))} className={INPUT_CLASS} />
                  <input type="url" placeholder="https://..." value={s.url} onChange={(e) => setSiteDraft((p) => ({ ...p, socials: p.socials.map((it, i) => (i === idx ? { ...it, url: e.target.value } : it)) }))} className={INPUT_CLASS} />
                  <button type="button" onClick={() => setSiteDraft((p) => ({ ...p, socials: p.socials.filter((_, i) => i !== idx) }))} className="cursor-pointer font-mono text-[10px] text-rose-300 uppercase">
                    Del
                  </button>
                </div>
              ))}
            </div>

            <div className="grid gap-4 border-t border-[rgba(233,229,221,0.1)] pt-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>SEO Title</label>
                <input type="text" value={siteDraft.seo.title} onChange={(e) => setSiteDraft((p) => ({ ...p, seo: { ...p.seo, title: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div>
                <label className={LABEL_CLASS}>SEO Keywords (comma-separated)</label>
                <input type="text" value={siteDraft.seo.keywordsText} onChange={(e) => setSiteDraft((p) => ({ ...p, seo: { ...p.seo, keywordsText: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>SEO Meta Description</label>
                <textarea rows={2} value={siteDraft.seo.description} onChange={(e) => setSiteDraft((p) => ({ ...p, seo: { ...p.seo, description: e.target.value } }))} className={`mt-1.5 ${INPUT_CLASS}`} />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSite || uploadingPortrait}
            className="cursor-pointer border border-[#C46B42] bg-[#C46B42] px-8 py-3.5 font-mono text-[11px] font-medium tracking-[0.18em] text-[#090909] uppercase transition-colors hover:bg-[#E9E5DD] hover:border-[#E9E5DD] disabled:opacity-60"
          >
            {savingSite ? 'Publishing...' : 'Save & Publish Site Content'}
          </button>
        </form>
      )}

      {/* TAB 3: CONTACT INBOX */}
      {activeTab === 'messages' && (
        <section className="mt-10 space-y-4">
          {messages.length === 0 ? (
            <p className="border border-dashed border-[rgba(233,229,221,0.16)] p-8 font-mono text-xs text-[#77736D] uppercase">
              No inquiries received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <article
                  key={msg._id}
                  className={`border p-5 ${
                    msg.isRead
                      ? 'border-[rgba(233,229,221,0.12)] bg-[#111110]'
                      : 'border-[#C46B42]/60 bg-[#171715]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-condensed text-2xl font-semibold uppercase text-[#E9E5DD]">
                        {msg.subject || 'Portfolio Inquiry'}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#AAA69E]">
                        {msg.name} &lt;{msg.email}&gt;
                      </p>
                    </div>
                    <div className="flex items-center gap-4 font-mono text-[10px] uppercase">
                      <button type="button" onClick={() => handleToggleRead(msg)} className="cursor-pointer text-[#C46B42] hover:text-[#E9E5DD]">
                        {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      <button type="button" onClick={() => handleDeleteMessage(msg._id)} className="cursor-pointer text-rose-300 hover:text-rose-200">
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="mt-4 max-w-3xl font-sans text-sm leading-relaxed text-[#E9E5DD]/85">
                    {msg.message}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
      {skillCropTarget && (
        <SkillImageCropperModal
          file={skillCropTarget.file}
          imageUrl={skillCropTarget.imageUrl}
          skillTitle={skillCropTarget.title}
          uploading={uploadingSkillIdx === skillCropTarget.idx}
          onCancel={() => {
            if (uploadingSkillIdx < 0) setSkillCropTarget(null);
          }}
          onConfirm={handleConfirmSkillCrop}
        />
      )}
    </main>
  );
}
