import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { gsap, useGSAP } from '../lib/gsap.js';

export default function ProjectsSection() {
  const sectionRef = useRef(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.projects
      .list()
      .then((data) => {
        if (active) setProjects(data.projects || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load projects');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      if (loading || projects.length === 0) return;

      gsap.from('.project-card', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [loading, projects.length] }
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="mx-auto max-w-[1440px] border-t border-[#3E3A38] px-6 py-24 sm:px-10 md:px-12"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase">
            Selected Works
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#F2EFE9] sm:text-4xl">
            Projects &amp; Case Studies
          </h2>
        </div>
        <Link
          to="/admin"
          className="font-mono text-[11px] font-normal tracking-[0.14em] text-[#ACA7A1] uppercase transition-colors duration-200 hover:text-[#DC6C57]"
        >
          Manage in Admin &rarr;
        </Link>
      </div>

      {loading && (
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse border border-[#3E3A38] bg-[#1B1C1F]"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-10 border border-rose-500/30 bg-rose-950/30 p-6 text-sm text-rose-300">
          {error}. Make sure the Express backend and MongoDB are running.
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <div className="mt-10 border border-dashed border-[#3E3A38] p-8 text-center">
          <p className="text-sm text-[#B8B3AD]">
            No projects in MongoDB yet. Sign in via{' '}
            <Link
              to="/admin"
              className="font-medium text-[#F2EFE9] underline decoration-[#DC6C57] underline-offset-4 hover:text-[#DC6C57]"
            >
              Admin
            </Link>{' '}
            or run <code className="bg-[#242529] px-1.5 py-0.5 font-mono text-xs text-[#F2EFE9]">npm run seed</code>.
          </p>
        </div>
      )}

      {!loading && !error && projects.length > 0 && (
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project._id}
              className="project-card flex flex-col justify-between border border-[#3E3A38] bg-[#1B1C1F] p-7 transition-colors duration-200 hover:border-[#DC6C57]"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#F2EFE9]">
                    {project.title}
                  </h3>
                  {project.featured && (
                    <span className="shrink-0 border border-[#DC6C57]/70 px-2.5 py-0.5 font-mono text-[10px] font-normal tracking-[0.14em] text-[#E68875] uppercase">
                      Featured
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#B8B3AD]">{project.summary}</p>

                {project.techStack?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-[#3E3A38] bg-[#242529] px-2.5 py-1 font-mono text-[10px] font-normal text-[#F0EDE8]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {(project.liveUrl || project.repoUrl) && (
                <div className="mt-6 flex items-center gap-5 border-t border-[#3E3A38] pt-4 text-xs font-medium">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#F2EFE9] underline decoration-[#DC6C57] underline-offset-4 transition-colors duration-200 hover:text-[#DC6C57]"
                    >
                      Live Demo &nearr;
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#B8B3AD] transition-colors duration-200 hover:text-[#F2EFE9]"
                    >
                      Source Code &nearr;
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
