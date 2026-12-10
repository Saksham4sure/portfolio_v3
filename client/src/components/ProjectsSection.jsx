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
      className="mx-auto max-w-[1440px] border-t border-[#DCD8D0] px-6 py-24 sm:px-10 md:px-12"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#C47A50] uppercase">
            Selected Works
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#202326] sm:text-4xl">
            Projects &amp; Case Studies
          </h2>
        </div>
        <Link
          to="/admin"
          className="font-mono text-[11px] font-normal tracking-[0.14em] text-[#696761] uppercase transition-colors duration-200 hover:text-[#C47A50]"
        >
          Manage in Admin &rarr;
        </Link>
      </div>

      {loading && (
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse border border-[#DCD8D0] bg-[#DCD8D0]/30"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-10 border border-rose-500/30 bg-rose-50 p-6 text-sm text-rose-700">
          {error}. Make sure the Express backend and MongoDB are running.
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <div className="mt-10 border border-dashed border-[#DCD8D0] p-8 text-center">
          <p className="text-sm text-[#696761]">
            No projects in MongoDB yet. Sign in via{' '}
            <Link
              to="/admin"
              className="font-medium text-[#202326] underline decoration-[#C47A50] underline-offset-4 hover:text-[#C47A50]"
            >
              Admin
            </Link>{' '}
            or run <code className="bg-[#DCD8D0]/50 px-1.5 py-0.5 font-mono text-xs">npm run seed</code>.
          </p>
        </div>
      )}

      {!loading && !error && projects.length > 0 && (
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project._id}
              className="project-card flex flex-col justify-between border border-[#DCD8D0] bg-[#F2F0EB] p-7 transition-colors duration-200 hover:border-[#C47A50]"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#202326]">
                    {project.title}
                  </h3>
                  {project.featured && (
                    <span className="shrink-0 border border-[#C47A50]/60 px-2.5 py-0.5 font-mono text-[10px] font-normal tracking-[0.14em] text-[#C47A50] uppercase">
                      Featured
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#696761]">{project.summary}</p>

                {project.techStack?.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-[#DCD8D0] bg-[#EAE7E0] px-2.5 py-1 font-mono text-[10px] font-normal text-[#202326]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {(project.liveUrl || project.repoUrl) && (
                <div className="mt-6 flex items-center gap-5 border-t border-[#DCD8D0] pt-4 text-xs font-medium">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#202326] underline decoration-[#C47A50] underline-offset-4 transition-colors duration-200 hover:text-[#C47A50]"
                    >
                      Live Demo &nearr;
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#696761] transition-colors duration-200 hover:text-[#202326]"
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
