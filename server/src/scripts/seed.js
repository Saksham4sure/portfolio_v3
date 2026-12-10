import { connectDB, disconnectDB } from '../config/db.js';
import { Project } from '../models/Project.js';

const starterProjects = [
  {
    title: 'Kinetic Motion Showcase',
    slug: 'kinetic-motion-showcase',
    summary: 'Interactive editorial portfolio driven by GSAP ScrollTrigger timelines and Lenis smooth scrolling.',
    description:
      'A high-frame-rate showcase demonstrating synchronized scroll choreography, pinned narrative sections, and responsive typography.',
    techStack: ['React', 'Vite', 'Tailwind CSS', 'GSAP', 'Lenis'],
    featured: true,
    order: 1,
  },
  {
    title: 'Full-Stack Portfolio CMS API',
    slug: 'fullstack-portfolio-cms-api',
    summary: 'REST API built with Express, Mongoose, JWT authentication, and bcrypt password hashing.',
    description:
      'Handles portfolio project management, contact inquiry persistence, rate-limited endpoints, and role-based admin authorization.',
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
