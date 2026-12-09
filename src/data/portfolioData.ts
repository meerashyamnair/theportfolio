export interface SkillCategory {
  id: string;
  label: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  status?: string;
  domain: string;
  technologies: string[];
  description: string;
  features: string[];
  pipeline?: string[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  metric: string;
  coursework?: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
}

export const PROFILE = {
  name: 'MEERA S NAIR',
  role: 'Computer Science & Engineering Student',
  tagline: 'The world is merciless, and its also very beautiful.',
  supportingText:
    'A Computer Science student passionate about AI-assisted applications, full-stack development, database-driven systems, and human-centered software design.',
  college: 'Saintgits College of Engineering',
  cgpa: 'CGPA: 9.3/10',
  focusStack: 'Python | Java | Full-Stack Development',
  email: 'meerasn.csb2428@saintgits.org',
  phone: '+91 8590313923',
  linkedin: 'https://linkedin.com/in/meerashyamnair',
  github: 'https://github.com/meerashyamnair',
  location: 'Kottayam, Kerala, India',
};

export const ABOUT_PARAGRAPHS = [
  "I'm a Computer Science and Engineering student at Saintgits College of Engineering with a strong foundation in programming, software development, and database systems.",
  'I enjoy building practical applications that solve real-world problems, particularly in artificial intelligence, productivity, education, and collaborative systems.',
  'My interests lie in intelligent software design, backend architecture, database optimization, and creating technology that adapts to people rather than the other way around.',
];

export const ABOUT_PILLARS = [
  {
    code: '01',
    title: 'Intelligent Systems',
    detail: 'AI-assisted workflows, predictive spoilage modeling, and context-aware study companions.',
  },
  {
    code: '02',
    title: 'Backend & Data',
    detail: 'Normalized relational schemas, optimized SQL retrieval, and modular system pipelines.',
  },
  {
    code: '03',
    title: 'Human-Centered Design',
    detail: 'Accessibility-first interfaces engineered for cognitive ease and real-world clarity.',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    label: 'Programming Languages',
    items: ['Python', 'Java', 'C', 'PHP', 'HTML', 'CSS'],
  },
  {
    id: 'web-db',
    label: 'Web & Database',
    items: [
      'Full-Stack Web Development',
      'SQL',
      'Relational Schema Design',
      'Query Optimization',
    ],
  },
  {
    id: 'core-cs',
    label: 'Core Computer Science',
    items: [
      'Data Structures',
      'Object-Oriented Programming',
      'DBMS',
      'Algorithm Design',
      'Software Development Fundamentals',
    ],
  },
  {
    id: 'ai-data',
    label: 'AI & Data',
    items: [
      'AI-Assisted Application Design',
      'Data-Driven Logic',
      'Predictive System Concepts',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['VS Code', 'Git', 'GitHub', 'Figma (Basics)', 'MS Office'],
  },
];

export const SOFT_SKILLS = [
  'Problem Solving',
  'Team Collaboration',
  'Communication',
  'Time Management',
  'Creative Thinking',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'adhd-productivity',
    number: '01',
    title: 'ADHD Assistive Productivity Application',
    status: 'Ongoing',
    domain: 'Cognitive Support · Accessibility',
    technologies: ['Java', 'AI Integration', 'UX-Driven Design', 'Productivity Systems'],
    description:
      'A Java-based cognitive support application designed for individuals with ADHD and executive function challenges, targeting task initiation, time blindness, and routine adherence.',
    features: [
      'Adaptive reminders calibrated to user behavior',
      'Habit tracking loops and focus-support features',
      'AI-powered study assistant with content summarization',
      'Personalized learning pathways for academic productivity',
      'Accessibility-first workflows that adapt to the user without rigid cognitive overload',
    ],
  },
  {
    id: 'food-shelf-life',
    number: '02',
    title: 'AI-Based Food Shelf Life Prediction System',
    domain: 'Predictive Modeling · Food Safety',
    technologies: ['Python', 'Predictive Modeling', 'Data-Driven Logic', 'Food Safety Systems'],
    description:
      'An intelligent prediction system that estimates food shelf life using environmental and chemical parameters to support safer storage decisions and reduce waste.',
    pipeline: [
      'Parameter Ingestion',
      'Spoilage Model Processing',
      'Shelf Life Output',
      'Decision Recommendation',
    ],
    features: [
      'Temperature, pH level, humidity, and food category inputs',
      'Data-driven spoilage estimation generating actionable timelines',
      'Food waste reduction and inventory management support',
      'Modular prediction pipeline for scalable, maintainable design',
      'Simulated household, commercial kitchen, and supply chain use cases',
    ],
  },
  {
    id: 'workload-tracker',
    number: '03',
    title: 'Collaborative Project Management & Workload Tracker',
    domain: 'Multi-User Systems · Coordination',
    technologies: ['Java', 'Multi-User Systems', 'Task Distribution', 'Real-Time Tracking'],
    description:
      'A multi-user application that intelligently distributes tasks among team members and monitors individual contributions in real time to improve team accountability.',
    features: [
      'Intelligent task allocation logic with workload balancing',
      'Real-time progress tracking and bottleneck surfacing',
      'Contribution monitoring and performance visibility',
      'Structured task assignment, status updates, and project health views',
    ],
  },
  {
    id: 'curriculum-navigator',
    number: '04',
    title: 'AI-Powered Academic Curriculum Navigator',
    domain: 'Database Systems · EdTech',
    technologies: ['DBMS', 'SQL', 'AI Integration', 'Educational Platform Design'],
    description:
      'A database-driven academic platform that enables students to explore university curricula filtered by institution, program, scheme, and semester.',
    features: [
      'University and institution filtering across programs and academic schemes',
      'Program and semester-based curriculum navigation',
      'AI-powered concise course summaries and interactive AI assistant',
      'Normalized relational database schema',
      'Optimized SQL queries for fast retrieval',
    ],
  },
  {
    id: 'bus-booking',
    number: '05',
    title: 'Smart Bus Ticket Booking & Management System',
    domain: 'Full-Stack Web · Operations',
    technologies: ['HTML', 'CSS', 'PHP', 'Full-Stack Web Development'],
    description:
      'A web-based bus ticket booking platform with dynamic seat selection, route filtering, and a comprehensive administrative management dashboard.',
    features: [
      'Dynamic seat selection and route filtering',
      'Real-time booking interface with clean UI design',
      'Admin dashboard for operational and route performance tracking',
      'Ticket sales and revenue tracking metrics',
      'End-to-end payment confirmation and ticket generation',
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'tedxsaintgits',
    organization: 'TEDxSaintgits',
    role: 'Media Team',
    period: 'June 2025 – Present',
    location: 'Saintgits College of Engineering, Kottayam, Kerala',
    highlights: [
      'Conceptualizing and creating digital content across platforms.',
      'Designing promotional posters and social media assets for event outreach.',
      'Producing short-form videos aligned with TEDx brand guidelines.',
      'Coordinating with event organizers to meet production deadlines.',
      'Maintaining consistent event branding and post-event digital archiving.',
    ],
  },
  {
    id: 'bvdata',
    organization: 'BVData Solutions',
    role: 'Python Intern',
    period: 'December 2025 – January 2026',
    location: 'Kottayam, Kerala, India (On-site)',
    highlights: [
      'Exposure to professional software development workflows and cross-functional collaboration.',
      'Python programming and data-handling scripting tasks under senior team guidance.',
      'Team collaboration, status reviews, and project management processes.',
      'Understanding software development lifecycle (SDLC) practices.',
      'Code review protocols, version management, and industry documentation standards.',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: 'Saintgits College of Engineering (Autonomous), Kerala',
    degree: 'B.Tech in Computer Science and Engineering',
    period: '2024 – 2028',
    metric: 'CGPA: 9.3/10',
    coursework: [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Object-Oriented Programming',
      'Computer Organization',
      'Discrete Mathematics',
    ],
  },
  {
    institution: 'NSS Higher Secondary School, Kidangoor, Kerala',
    degree: 'Higher Secondary Education – Biology Science',
    period: '2022 – 2024',
    metric: 'Score: 98.3%',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { title: 'Career Essentials in Generative AI', issuer: 'Microsoft & LinkedIn' },
  { title: 'Streamlining Your Work with Microsoft Copilot', issuer: 'Microsoft' },
  { title: 'Introduction to Artificial Intelligence', issuer: 'LinkedIn Learning' },
  { title: 'Ethics in the Age of Generative AI', issuer: 'LinkedIn Learning' },
  { title: 'Responsible AI: Applying AI Principles with Google Cloud', issuer: 'Google' },
  { title: 'Generative AI: The Evolution of Thoughtful Online Search', issuer: 'LinkedIn Learning' },
  { title: 'Learning Microsoft 365 Copilot for Work (2024)', issuer: 'LinkedIn Learning' },
  { title: 'What Is Generative AI?', issuer: 'LinkedIn Learning' },
];

export const ACHIEVEMENTS = [
  'Participant — ACM Student Chapter Bootcamp, Saintgits College of Engineering (problem-solving, programming, and teamwork)',
  'Participant — Tatva Workshop, Saintgits College of Engineering',
  'Participant — ACM Ideathon, Saintgits College of Engineering',
];

export const VOLUNTEERING = {
  role: 'NSS Volunteer — National Service Scheme',
  period: 'August 2024 – Present',
  location: 'Saintgits College of Engineering, Kottayam, Kerala',
  items: [
    'Community outreach initiatives',
    'Social welfare drives',
    'Campus-based service programs',
    'Awareness campaigns',
    'Cleanliness drives',
    'Team coordination and event management',
  ],
};

export const INTERESTS = [
  {
    title: 'Artificial Intelligence & Machine Learning',
    tag: 'AI / ML',
  },
  {
    title: 'Backend Architecture & REST API Design',
    tag: 'Systems',
  },
  {
    title: 'Database Optimization',
    tag: 'Data',
  },
  {
    title: 'Human-Centered Software Design',
    tag: 'Human UX',
  },
  {
    title: 'UI/UX-Focused Application Development',
    tag: 'Interface',
  },
  {
    title: 'Real-Time System Architecture',
    tag: 'Concurrency',
  },
];
