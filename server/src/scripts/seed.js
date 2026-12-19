import { connectDB, disconnectDB } from '../config/db.js';
import { Project } from '../models/Project.js';

const starterProjects = [
  {
    title: 'Kinetic Motion Showcase',
    slug: 'kinetic-motion-showcase',
    category: 'Interactive Editorial Web',
    role: 'Creative Frontend & Motion',
    client: 'Studio Archive',
    year: '2026',
    summary: 'Interactive editorial portfolio driven by GSAP ScrollTrigger timelines and Lenis smooth scrolling.',
    description:
      'A high-frame-rate showcase demonstrating synchronized scroll choreography, pinned narrative sections, and responsive typography built around a custom dark editorial design system.\n\nEvery interaction — from directional cursor fills and blueprint selection frames to scrubbed horizontal showcases — was engineered to keep GPU layer overhead minimal while preserving tactile responsiveness across desktop and mobile viewports.',
    challenge:
      'Coordinating Lenis smooth scrolling, pinned horizontal ScrollTrigger sections, and interactive canvas blueprint frames without causing layout thrashing or jitter on lower-powered devices.',
    solution:
      'Unified animation updates on a single GSAP ticker loop, batched DOM measurements into ResizeObservers, and avoided expensive paint properties in favor of GPU-composited transforms and clip-path reveals.',
    highlights: [
      '60fps scrubbed horizontal project track synced with Lenis RAF',
      'Zero-allocation canvas blueprint overlays and directional cursor fills',
      'Bidirectional ScrollTrigger word-by-word narrative illumination',
    ],
    techStack: ['React', 'Vite', 'Tailwind CSS', 'GSAP', 'Lenis'],
    featured: true,
    order: 1,
  },
  {
    title: 'Full-Stack Portfolio CMS API',
    slug: 'fullstack-portfolio-cms-api',
    category: 'Backend & CMS Architecture',
    role: 'Full-Stack Engineer',
    client: 'Personal Platform',
    year: '2026',
    summary: 'REST API built with Express, Mongoose, JWT authentication, and bcrypt password hashing.',
    description:
      'Handles portfolio project management, contact inquiry persistence, rate-limited endpoints, and role-based admin authorization backed by MongoDB and Cloudinary media pipelines.\n\nDesigned with strict payload sanitization, HTTP-only 24-hour signed cookies, and automatic orphan asset cleanup whenever cover images or showcase galleries are updated or deleted.',
    challenge:
      'Securing admin media uploads and rich project mutations against polyglot files, prototype pollution, and unauthenticated origin requests without degrading editor ergonomics.',
    solution:
      'Implemented binary magic-byte inspection before streaming buffers to Cloudinary, recursive payload sanitization, strict URL validation, and credential-versioned JWT cookies.',
    highlights: [
      'Binary image signature verification for PNG, JPEG, WebP, and AVIF uploads',
      'Automatic Cloudinary asset lifecycle cleanup on project updates and deletes',
      'Rate-limited authentication and contact endpoints with Helmet CSP headers',
    ],
    techStack: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT', 'bcrypt'],
    featured: true,
    order: 2,
  },
];

async function seed() {
  await connectDB();

  const existing = await Project.countDocuments();
  if (existing === 0) {
    await Project.insertMany(starterProjects);
    console.log(`Seeded ${starterProjects.length} starter projects.`);
  } else {
    console.log(`Skipped seeding: ${existing} project(s) already exist.`);
  }

  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
